"""Mô phỏng luồng lô Gold theo giờ và gài sự cố đã biết nguyên nhân để đo MTTD, MTTDiag, độ đúng chẩn đoán.

Chỉ dùng dữ liệu GIẢ (tools/make_synthetic_gold.make_gold). Đồng hồ mô phỏng: lô k đến lúc T0 + k giờ;
thời gian tính toán thật của bộ giám sát (đo bằng perf_counter) được cộng vào đồng hồ mô phỏng.
"""
from __future__ import annotations

import sys
import zlib
import time
from dataclasses import dataclass
from typing import Callable

import numpy as np
import pandas as pd

from observability.contract import ROOT, Contract
from observability.diagnose import diagnose, impact, remediate
from observability.incidents import Incident, IncidentLog
from observability.monitor import PASS, Monitor, Reference, alerts, load_slos, psi_hist
from observability.profile import profile_pandas

sys.path.insert(0, str(ROOT / "tools"))
from make_synthetic_gold import make_gold  # noqa: E402

T0 = pd.Timestamp("2180-01-01 00:00")


# ------------------------------------------------------------------ lô sạch
def clean_batch(contract: Contract, k: int, seed: int, rows: int = 2000) -> tuple[pd.DataFrame, dict, pd.Timestamp]:
    rng = np.random.default_rng(seed * 100_003 + k)
    n = int(max(200, rng.normal(rows, rows * 0.05)))
    df = make_gold(contract.task, n, int(rng.integers(1 << 30)))
    bt = T0 + pd.Timedelta(hours=k)
    df["hadm_id"] = 30_000_000 + k * 100_000 + np.arange(n)
    if "admittime" in df:
        df["admittime"] = bt - pd.Timedelta(hours=24) - pd.to_timedelta(rng.uniform(0, 12 * 60, n), unit="m")
        if contract.task == "p1":
            df["prediction_time"] = df["admittime"] + pd.Timedelta(hours=24)
    man = {"status": "OK",
           "steps": [{"step": "features", "status": "OK", "seconds": float(rng.normal(350, 15))},
                     {"step": "validate", "status": "OK", "seconds": float(rng.normal(480, 20))}],
           "stage_rows": {"bronze": float(rng.normal(5e6, 5e4)), "silver": float(rng.normal(4.9e6, 5e4)),
                          "cohort": n * 1.0, "features": n * 1.0, "gold": n * 1.0}}
    return df, man, bt


# ------------------------------------------------------------------ sự cố
def _scale(df, cols, f):
    for c in cols:
        if c in df:
            df[c] = df[c] * f
    return df


def inj_schema_drop(df, man, rng):
    return df.drop(columns=[c for c in df if c.startswith("troponin_t_")]), man


def inj_type_change(df, man, rng):
    df["creatinine_first"] = df["creatinine_first"].map(lambda v: "" if pd.isna(v) else f"{v:.2f}")
    return df, man


def inj_leakage(df, man, rng):
    df["dischtime"] = pd.to_datetime(df["admittime"]) + pd.to_timedelta(rng.gamma(2, 2.5, len(df)), unit="D")
    return df, man


def inj_duplicate(df, man, rng):
    d = pd.concat([df, df.sample(frac=.10, random_state=int(rng.integers(1 << 30)))], ignore_index=True)
    man["stage_rows"]["gold"] = len(d)
    return d, man


def inj_partial(df, man, rng):
    d = df.sample(frac=.45, random_state=int(rng.integers(1 << 30))).reset_index(drop=True)
    for st in ("cohort", "features", "gold"):
        man["stage_rows"][st] = len(d)
    return d, man


def inj_parse(df, man, rng):
    m = rng.random(len(df)) < .6
    for c in ("lactate_first", "lactate_min", "lactate_max"):
        df.loc[m, c] = np.nan
    df["lactate_missing"] = df["lactate_first"].isna().astype(int)
    return df, man


def inj_source_missing(df, man, rng):
    for c in ("hr_mean", "hr_max", "sbp_min", "sbp_mean", "dbp_mean", "mbp_min", "rr_mean", "rr_max", "spo2_min", "temp_max_c"):
        df[c] = np.nan
    df["vitals_missing"] = 1
    return df, man


def inj_unit(df, man, rng):
    return _scale(df, ["creatinine_first", "creatinine_min", "creatinine_max", "creatinine_last"], 88.4), man


def _case_mix(df, rng, age, icu, labs):
    df["age"] = np.clip(df["age"] + age, 18, 91)
    if icu:
        flip = (df["in_icu_24h"] == 0) & (rng.random(len(df)) < icu)
        df.loc[flip, "in_icu_24h"] = 1
    df["n_lab_tests_24h"] = (df["n_lab_tests_24h"] * labs).round().astype(int)
    return df


def inj_shift(df, man, rng):
    return _case_mix(df, rng, 8, .3, 1.3), man


def inj_shift_mild(df, man, rng):
    return _case_mix(df, rng, 4, 0, 1.0), man


def _label(df, rng, q, label):
    flip = (df[label] == 0) & (rng.random(len(df)) < q)
    df.loc[flip, label] = 1
    return df


def inj_label_shift(df, man, rng, label="label_mortality"):
    return _label(df, rng, .06, label), man


def inj_label_shift_mild(df, man, rng, label="label_mortality"):
    return _label(df, rng, .02, label), man


def inj_time_window(df, man, rng):
    df["prediction_time"] = pd.to_datetime(df["admittime"]) + pd.Timedelta(hours=48)
    return df, man


def inj_label_join(df, man, rng, label="label_mortality"):
    m = rng.random(len(df)) < .03
    df.loc[m, label] = 2
    return df, man


def inj_stale(df, man, rng):
    for c in ("admittime", "prediction_time"):
        if c in df:
            df[c] = pd.to_datetime(df[c]) - pd.Timedelta(days=10)
    return df, man


def inj_pipeline_failure(df, man, rng):
    man["status"] = "FAILED"
    man["steps"][-1]["status"] = "FAILED"
    return df, man


@dataclass
class Scenario:
    name: str
    true_cause: str
    pillar: str
    fn: Callable | None      # None = lô không đến (trễ)
    label: str = "Sự cố"


SCENARIOS = [
    Scenario("schema_drop", "schema_drop", "schema", inj_schema_drop, "Mất cột troponin"),
    Scenario("type_change", "type_change", "schema", inj_type_change, "Cột creatinine thành chuỗi"),
    Scenario("leakage_column", "leakage_column", "schema", inj_leakage, "Lọt cột dischtime"),
    Scenario("duplicate_load", "duplicate_load", "volume", inj_duplicate, "Ghi trùng 10% dòng"),
    Scenario("partial_load", "partial_load", "volume", inj_partial, "Mất 55% dòng"),
    Scenario("upstream_delay", "upstream_delay", "freshness", None, "Lô trễ 3 giờ"),
    Scenario("stale_source", "stale_source", "freshness", inj_stale, "Xử lý lại ảnh chụp cũ"),
    Scenario("parse_failure", "parse_failure", "distribution", inj_parse, "Lactate đọc lỗi → thiếu"),
    Scenario("source_missing", "source_missing", "distribution", inj_source_missing, "Mất chartevents"),
    Scenario("unit_change", "unit_change", "distribution", inj_unit, "Creatinine đổi sang µmol/L"),
    Scenario("distribution_shift", "distribution_shift", "distribution", inj_shift, "Đổi case-mix mạnh"),
    Scenario("distribution_shift_mild", "distribution_shift", "distribution", inj_shift_mild, "Tuổi +4 năm"),
    Scenario("label_shift", "label_shift", "distribution", inj_label_shift, "Tỷ lệ kết cục ×2"),
    Scenario("label_shift_mild", "label_shift", "distribution", inj_label_shift_mild, "Tỷ lệ kết cục ×1,3"),
    Scenario("time_window_error", "time_window_error", "lineage", inj_time_window, "Mốc dự đoán +48h"),
    Scenario("label_join_error", "label_join_error", "lineage", inj_label_join, "Nhãn sai giá trị"),
    Scenario("pipeline_failure", "pipeline_failure", "pipeline", inj_pipeline_failure, "Bước validate lỗi"),
]

# ------------------------------------------------------------------ phương pháp đối chứng
# B0: cổng chất lượng hiện có của pipeline (chạy khi ghi Gold); B1: B0 + PSI ngưỡng quy ước 0.25 mỗi lô.
B0_CHECKS = {"missing_columns", "forbidden_columns", "duplicate_keys", "label_invalid", "prediction_time_offset",
             "key_nulls", "status", "failed_steps"}


def method_alerts(checks: list[dict], prof: dict, ref: Reference) -> dict[str, bool]:
    a = alerts(checks)
    b0 = any(c["check"] in B0_CHECKS for c in a)
    psi_fixed = any(psi_hist(ref.profile["num"][c]["hist"][:-1], d["hist"][:-1]) > 0.25
                    for c, d in prof["num"].items() if c in ref.profile["num"]
                    and len(d["hist"]) == len(ref.profile["num"][c]["hist"]))
    return {"B0_gates": b0, "B1_gates_psi025": b0 or psi_fixed,
            "ours_no_window": any("@window" not in c["check"] for c in a), "ours": bool(a)}


# ------------------------------------------------------------------ mô hình nhỏ để ước tính tác động
class ScoreModel:
    def __init__(self, ref_df: pd.DataFrame, contract: Contract, seed: int = 0):
        import lightgbm as lgb
        self.cols = [c for c in contract.features if contract.columns[c] != "string" and c in ref_df]
        half = np.arange(len(ref_df)) % 2 == 0          # học trên nửa, đặt ngưỡng trên nửa còn lại
        X = self._X(ref_df)
        self.m = lgb.LGBMClassifier(n_estimators=150, learning_rate=.05, num_leaves=15, verbose=-1, random_state=seed)
        self.m.fit(X[half], ref_df[contract.label][half])
        s = self.m.predict_proba(X[~half])[:, 1]
        self.thr = float(np.quantile(s, .9))
        self.ref_alert = float((s >= self.thr).mean())
        self.ref_mean = float(s.mean())
        imp = self.m.booster_.feature_importance("gain")
        self.importance = dict(zip(self.cols, map(float, imp)))

    def _X(self, df):
        return pd.DataFrame({c: pd.to_numeric(df[c], errors="coerce") if c in df else np.nan for c in self.cols})

    def score(self, df):
        return self.m.predict_proba(self._X(df))[:, 1]

    def shift(self, df) -> dict:
        s = self.score(df)
        return {"alert_rate": round(float((s >= self.thr).mean()), 4), "ref_alert_rate": round(self.ref_alert, 4),
                "mean_score_change": round(float(s.mean() - self.ref_mean), 4)}


# ------------------------------------------------------------------ một lần thử
def build_reference(contract, slos, seed, rows=2000):
    nb = slos["reference"]["batches"]
    batches, mans = [], []
    for k in range(nb):
        d, m, _ = clean_batch(contract, k, seed, rows)
        batches.append(d)
        mans.append(m)
    w = slos["reference"]["window_batches"]
    ref = Reference.fit(batches, contract, slos, sizes=[rows, rows * w], manifests=mans, seed=seed)
    return ref, pd.concat(batches, ignore_index=True)


def run_trial(sc: Scenario, ref: Reference, model: ScoreModel | None, slos: dict, seed: int, rows=2000,
              warmup=3, persist=4, start_k=100) -> tuple[Incident, dict, list[dict]]:
    """warmup lô sạch → sự cố kéo dài `persist` lô. Trả sự cố (theo hệ của nhóm) và mốc phát hiện của mọi phương pháp."""
    c = ref.contract
    mon = Monitor(ref, slos)
    rng = np.random.default_rng(seed)
    interval = pd.Timedelta(minutes=slos["batch"]["interval_minutes"])
    poll = pd.Timedelta(minutes=slos["batch"]["freshness_poll_minutes"])
    clean_alerts = []
    last_arrival = None
    for k in range(start_k, start_k + warmup):
        d, m, bt = clean_batch(c, k, seed, rows)
        p = profile_pandas(d, c, ref.edges)
        ch = mon.evaluate(p, m, bt)
        clean_alerts.append(method_alerts(ch, p, ref))
        last_arrival = bt
    k0 = start_k + warmup
    occurred = T0 + k0 * interval
    inc = Incident(f"{sc.name}-{seed}", sc.name, sc.true_cause, occurred)
    first: dict[str, pd.Timestamp | None] = {m: None for m in ("B0_gates", "B1_gates_psi025", "ours_no_window", "ours")}

    if sc.fn is None:   # lô không đến: bộ giám sát kiểm tra độ tươi mới theo chu kỳ
        now = last_arrival
        while now < occurred + 3 * interval:
            now = now + poll
            t = time.perf_counter()
            ch = mon.poll_freshness(now, last_arrival)
            dt = time.perf_counter() - t
            if alerts(ch):
                det = now + pd.Timedelta(seconds=dt)
                first["ours"] = first["ours_no_window"] = det
                t = time.perf_counter()
                hyp = diagnose(ch, mon.history[-1], ref)
                imp = impact(hyp[0], mon.history[-1], ref) if hyp else None
                rem = remediate(hyp[0]) if hyp else []
                inc.detected_at, inc.detect_check = det, alerts(ch)[0]["check"]
                inc.diagnosed_at = det + pd.Timedelta(seconds=time.perf_counter() - t)
                inc.top_causes, inc.impact, inc.remediation = [h["cause"] for h in hyp], imp, rem
                break
        return inc, first, clean_alerts

    for j in range(persist):
        k = k0 + j
        d, m, bt = clean_batch(c, k, seed, rows)
        twin = d.copy()
        d, m = sc.fn(d, m, np.random.default_rng(seed * 7 + j))
        t = time.perf_counter()
        p = profile_pandas(d, c, ref.edges)
        ch = mon.evaluate(p, m, bt)
        dt = time.perf_counter() - t
        flags = method_alerts(ch, p, ref)
        arrival = bt + pd.Timedelta(seconds=dt)
        for meth, on in flags.items():
            if on and first[meth] is None:
                first[meth] = arrival
        if flags["ours"] and inc.detected_at is None:
            t = time.perf_counter()
            hyp = diagnose(ch, p, ref, m)
            shift = model.shift(d) if model else None
            imp = impact(hyp[0], p, ref, model.importance if model else None, shift) if hyp else None
            rem = remediate(hyp[0]) if hyp else []
            inc.detected_at, inc.detect_check = arrival, alerts(ch)[0]["check"]
            inc.diagnosed_at = arrival + pd.Timedelta(seconds=time.perf_counter() - t)
            inc.top_causes, inc.impact, inc.remediation = [h["cause"] for h in hyp], imp, rem
            if model and imp is not None:
                # Tác động thật (chỉ đo được trong mô phỏng vì có bản sạch song sinh): tỷ lệ bệnh nhân bị đổi cờ
                # cảnh báo hoặc mất dự đoán so với khi dữ liệu đúng.
                ok = pd.Series(model.score(twin) >= model.thr, index=twin["hadm_id"].to_numpy())
                dd = d.drop_duplicates("hadm_id") if "hadm_id" in d else d
                bad = pd.Series(model.score(dd) >= model.thr, index=dd["hadm_id"].to_numpy()).reindex(ok.index)
                imp["true_alert_flip_share"] = round(float((bad.isna() | (bad != ok)).mean()), 4)
                imp["detect_seconds"] = round(dt, 4)
    return inc, first, clean_alerts


def clean_stream(ref: Reference, slos: dict, seed: int, n: int, rows=2000, start_k=10_000) -> list[dict]:
    """Chạy n lô sạch để đo tỷ lệ báo động giả của từng phương pháp."""
    mon = Monitor(ref, slos)
    out = []
    for k in range(start_k, start_k + n):
        d, m, bt = clean_batch(ref.contract, k, seed, rows)
        p = profile_pandas(d, ref.contract, ref.edges)
        ch = mon.evaluate(p, m, bt)
        f = method_alerts(ch, p, ref)
        f["checks"] = [x["check"] for x in alerts(ch)]
        out.append(f)
    return out


def run_all(seeds=range(5), rows=2000, task="p1", slos=None, scenarios=None, log=print) -> dict:
    slos = slos or load_slos()
    c = Contract.load(task)
    incidents = IncidentLog()
    det_rows = []
    clean_flags = []
    for seed in seeds:
        ref, ref_df = build_reference(c, slos, 1000 + seed, rows)
        model = ScoreModel(ref_df, c, seed)
        for sc in scenarios or SCENARIOS:
            inc, first, cl = run_trial(sc, ref, model, slos, 50_000 + seed * 101 + zlib.crc32(sc.name.encode()) % 997, rows)
            incidents.add(inc)
            clean_flags += cl
            for meth, ts in first.items():
                det_rows.append({"seed": seed, "scenario": sc.name, "method": meth, "detected": ts is not None,
                                 "ttd_min": None if ts is None else (ts - inc.occurred_at).total_seconds() / 60})
        log(f"seed {seed}: xong {len(scenarios or SCENARIOS)} kịch bản")
    return {"incidents": incidents, "detections": pd.DataFrame(det_rows), "clean_flags": clean_flags}
