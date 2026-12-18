"""Bộ giám sát: so hồ sơ của lô (và cửa sổ trượt) với tham chiếu theo Data SLO của sáu trụ cột."""
from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
import yaml

from observability.contract import ROOT, Contract
from observability.profile import fit_edges, merge, profile_pandas

PASS, WARN, FAIL = "PASS", "WARN", "FAIL"
PILLARS = ["freshness", "volume", "schema", "distribution", "lineage", "pipeline"]
EPS = 1e-4


def load_slos(path: str | Path | None = None) -> dict:
    return yaml.safe_load(Path(path or ROOT / "configs/data_slos.yaml").read_text(encoding="utf-8"))


def check(pillar: str, name: str, status: str, observed=None, threshold=None, columns=None, detail: str = "") -> dict:
    return {"pillar": pillar, "check": name, "status": status, "observed": observed, "threshold": threshold,
            "columns": list(columns or []), "detail": detail}


def _props(hist: list[int]) -> np.ndarray:
    h = np.asarray(hist, dtype=float)
    return h / h.sum() if h.sum() else h


def psi_hist(ref: list[int], cur: list[int]) -> float:
    a, b = _props(ref) + EPS, _props(cur) + EPS
    return float(np.sum((b - a) * np.log(b / a)))


@dataclass
class Reference:
    """Tham chiếu học từ các lô sạch đầu tiên: biên histogram, hồ sơ gộp, số dòng, ngưỡng PSI null."""
    contract: Contract
    edges: dict[str, list[float]]
    profile: dict
    rows_median: float
    psi_null: dict[int, dict[str, float]] = field(default_factory=dict)   # cỡ mẫu → ngưỡng từng cột
    stage_rows: dict[str, float] = field(default_factory=dict)

    @classmethod
    def fit(cls, batches: list[pd.DataFrame], contract: Contract, slos: dict, sizes: list[int] | None = None,
            manifests: list[dict] | None = None, seed: int = 42) -> "Reference":
        ref = pd.concat(batches, ignore_index=True)
        edges = fit_edges(ref, [c for c in contract.numeric() if c != contract.label])
        prof = profile_pandas(ref, contract, edges)
        r = cls(contract=contract, edges=edges, profile=prof, rows_median=float(np.median([len(b) for b in batches])))
        cfg = slos["reference"]
        for n in sizes or []:
            r.psi_null[n] = r._null_thresholds(ref, n, cfg["psi_null_boot"], cfg["psi_null_quantile"], seed)
        if manifests:
            keys = set().union(*[m.get("stage_rows", {}).keys() for m in manifests])
            r.stage_rows = {k: float(np.median([m["stage_rows"][k] for m in manifests if k in m.get("stage_rows", {})]))
                            for k in keys}
        return r

    def _null_thresholds(self, ref: pd.DataFrame, n: int, n_boot: int, q: float, seed: int) -> dict[str, float]:
        """Ngưỡng PSI theo phân phối null, kiểm soát báo động giả trên CẢ lô (family-wise).

        Bootstrap hai mẫu rời nhau cỡ n từ chính tham chiếu (không có drift). Mỗi cột chuẩn hoá PSI bằng trung vị
        null của nó; thống kê của một lần bootstrap là MAX trên mọi cột (kiểu Westfall–Young). Ngưỡng của cột
        = phân vị q của max đó × trung vị null của cột, nên xác suất có ít nhất một cột vượt khi không drift ≈ 1 − q.
        PSI chỉ tính trên phần có giá trị (bỏ ô thiếu), vì tỷ lệ thiếu có kiểm tra riêng.
        """
        rng = np.random.default_rng(seed)
        m = min(n, len(ref) // 2)
        vals: dict[str, list[float]] = {}
        for _ in range(n_boot):
            idx = rng.permutation(len(ref))
            pa = profile_pandas(ref.iloc[idx[:m]], self.contract, self.edges)
            pb = profile_pandas(ref.iloc[idx[m:2 * m]], self.contract, self.edges)
            for c in pa["num"]:
                vals.setdefault(c, []).append(psi_hist(pa["num"][c]["hist"][:-1], pb["num"][c]["hist"][:-1]))
        cols = [c for c, v in vals.items() if np.median(v) > 0]
        V = np.array([vals[c] for c in cols])                       # cột × bootstrap
        med = np.median(V, axis=1, keepdims=True)
        t = float(np.quantile((V / med).max(axis=0), q))
        return {c: float(t * med[i, 0]) for i, c in enumerate(cols)}

    def null_for(self, n: int) -> dict[str, float]:
        if not self.psi_null:
            return {}
        k = min(self.psi_null, key=lambda s: abs(s - n))
        return self.psi_null[k]


class Monitor:
    """Chạy kiểm tra theo SLO trên từng lô khi lô đến, và kiểm tra độ tươi mới theo chu kỳ."""

    def __init__(self, reference: Reference, slos: dict | None = None):
        self.ref = reference
        self.c = reference.contract
        self.slos = slos or load_slos()
        self.history: list[dict] = []

    # ---------------- độ tươi mới (chạy theo chu kỳ, kể cả khi chưa có lô mới) ----------------
    def poll_freshness(self, now: pd.Timestamp, last_arrival: pd.Timestamp | None) -> list[dict]:
        s = self.slos["slos"]["freshness"]
        limit = self.slos["batch"]["interval_minutes"] + s["max_delay_minutes"]
        if last_arrival is None:
            return []
        late = (now - last_arrival).total_seconds() / 60
        return [check("freshness", "batch_delay_minutes", FAIL if late > limit else PASS, round(late, 1), limit,
                      detail="chưa nhận lô mới đúng hạn" if late > limit else "")]

    # ---------------- kiểm tra một lô khi đến ----------------
    def evaluate(self, prof: dict, manifest: dict | None = None, batch_time: pd.Timestamp | None = None) -> list[dict]:
        out: list[dict] = []
        sl = self.slos["slos"]
        self.history.append(prof)
        out += self._freshness(prof, batch_time, sl["freshness"])
        out += self._volume(prof, sl["volume"])
        out += self._schema(prof, sl["schema"])
        out += self._distribution(prof, sl["distribution"], single=True)
        w = self.slos["reference"]["window_batches"]
        if len(self.history) >= w:
            win = merge(self.history[-w:])
            out += [dict(x, check=x["check"] + "@window") for x in self._distribution(win, sl["distribution"], single=False)
                    if x["status"] != PASS]
        out += self._lineage(prof, sl["lineage"])
        out += self._pipeline(manifest, sl["pipeline"])
        return out

    def _freshness(self, prof, batch_time, s) -> list[dict]:
        if batch_time is None or not prof.get("max_admittime"):
            return []
        age = (pd.Timestamp(batch_time) - pd.Timestamp(prof["max_admittime"])).total_seconds() / 3600
        return [check("freshness", "data_age_hours", FAIL if age > s["max_data_age_hours"] else PASS, round(age, 1),
                      s["max_data_age_hours"], detail="dữ liệu cũ so với thời điểm lô" if age > s["max_data_age_hours"] else "")]

    def _volume(self, prof, s) -> list[dict]:
        dev = (prof["rows"] - self.ref.rows_median) / self.ref.rows_median
        st = FAIL if abs(dev) > s["rel_tolerance_fail"] else WARN if abs(dev) > s["rel_tolerance_warn"] else PASS
        out = [check("volume", "row_count_deviation", st, round(dev, 3), s["rel_tolerance_warn"])]
        out.append(check("volume", "duplicate_keys", FAIL if prof["dup_keys"] > s["max_duplicate_keys"] else PASS,
                         prof["dup_keys"], s["max_duplicate_keys"], self.c.primary_key))
        return out

    def _schema(self, prof, s) -> list[dict]:
        cols = prof["columns"]
        missing = [c for c in self.c.columns if c not in cols]
        extra = [c for c in cols if c not in self.c.columns and c not in self.c.forbidden]
        forbidden = [c for c in cols if c in self.c.forbidden]
        want = {"long": "int", "int": "int", "double": "double", "string": "string", "timestamp": "timestamp"}
        bad_type = [c for c, k in cols.items() if c in self.c.columns and not _compatible(want[self.c.columns[c]], k)]
        out = [check("schema", "missing_columns", FAIL if missing else PASS, len(missing), 0, missing),
               check("schema", "forbidden_columns", FAIL if forbidden else PASS, len(forbidden), 0, forbidden),
               check("schema", "type_mismatch", FAIL if bad_type else PASS, len(bad_type), 0, bad_type)]
        if not s["allow_extra_columns"]:
            out.append(check("schema", "extra_columns", WARN if extra else PASS, len(extra), 0, extra))
        return out

    def _distribution(self, prof, s, single: bool) -> list[dict]:
        out = []
        rp = self.ref.profile["num"]
        null_up, oor, over = [], [], []
        null_thr = self.ref.null_for(prof["rows"])
        for c, d in prof["num"].items():
            if c not in rp:
                continue
            rows = d["n"] + d["null"]
            ref_rows = rp[c]["n"] + rp[c]["null"]
            if rows == 0:
                continue
            dn = d["null"] / rows - rp[c]["null"] / ref_rows
            if dn > s["max_null_rate_increase"]:
                null_up.append(c)
            if d["n"] and d["oor"] / d["n"] - rp[c]["oor"] / max(rp[c]["n"], 1) > s["max_out_of_range_increase"]:
                oor.append(c)
            thr = null_thr.get(c)
            if thr is not None and len(d["hist"]) == len(rp[c]["hist"]):
                # PSI chỉ trên phần có giá trị (thiếu đã có kiểm tra riêng)
                if psi_hist(rp[c]["hist"][:-1], d["hist"][:-1]) > thr:
                    over.append(c)
        out.append(check("distribution", "null_rate_increase", FAIL if null_up else PASS, len(null_up),
                         s["max_null_rate_increase"], null_up))
        out.append(check("distribution", "out_of_range", FAIL if oor else PASS, len(oor), s["max_out_of_range_increase"], oor))
        out.append(check("distribution", "psi_over_null", WARN if len(over) >= s["min_features_over_null_warn"] and null_thr else PASS,
                         len(over), "null q", over))
        if "label" in prof and "label" in self.ref.profile and prof["label"]["n"]:
            p0 = self.ref.profile["label"]["pos"] / max(self.ref.profile["label"]["n"], 1)
            n = prof["label"]["n"]
            z = (prof["label"]["pos"] / n - p0) / np.sqrt(max(p0 * (1 - p0), 1e-9) / n)
            out.append(check("distribution", "label_rate_z", WARN if abs(z) > s["label_rate_z_fail"] else PASS, round(float(z), 2),
                             s["label_rate_z_fail"], [self.c.label]))
        return out

    def _lineage(self, prof, s) -> list[dict]:
        out = []
        if "bad_prediction_time" in prof:
            b = prof["bad_prediction_time"]
            out.append(check("lineage", "prediction_time_offset", FAIL if b > s["max_bad_prediction_time"] else PASS, b,
                             s["max_bad_prediction_time"], ["prediction_time"]))
        if "label" in prof:
            b = prof["label"]["invalid"]
            out.append(check("lineage", "label_invalid", FAIL if b > s["max_label_invalid"] else PASS, b, 0, [self.c.label]))
        out.append(check("lineage", "key_nulls", FAIL if prof.get("key_nulls", 0) else PASS, prof.get("key_nulls", 0), 0,
                         self.c.primary_key))
        return out

    def _pipeline(self, manifest, s) -> list[dict]:
        if manifest is None:
            return [check("pipeline", "manifest_present", FAIL, 0, 1, detail="lô không có manifest")]
        out = [check("pipeline", "status", FAIL if manifest.get("status") != s["required_status"] else PASS,
                     manifest.get("status"), s["required_status"])]
        slow = [st["step"] for st in manifest.get("steps", []) if st.get("seconds", 0) > s["max_step_seconds"]]
        failed = [st["step"] for st in manifest.get("steps", []) if st.get("status") != "OK"]
        out.append(check("pipeline", "failed_steps", FAIL if failed else PASS, len(failed), 0, failed))
        out.append(check("pipeline", "slow_steps", WARN if slow else PASS, len(slow), s["max_step_seconds"], slow))
        return out


def _compatible(want: str, got: str) -> bool:
    if want == got:
        return True
    return {want, got} <= {"int", "double"}     # int lưu thành double khi có giá trị thiếu là bình thường


def alerts(checks: list[dict]) -> list[dict]:
    return [c for c in checks if c["status"] != PASS]
