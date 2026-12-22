"""Nối bộ giám sát vào pipeline: chấm từng lô Gold TRƯỚC khi phát hành.

    assess()        lập hồ sơ lô → kiểm tra Data SLO → chẩn đoán → tác động → khắc phục → chặn hay cho qua
    finalize()      ghi nhật ký; lô đã phát hành được đưa vào cửa sổ trượt, lô đầu tiên thành mốc tham chiếu
    step_failure()  ghi sự cố khi một bước pipeline dừng giữa chừng (chưa có Gold để chấm)

Hai nơi lưu:
  - riêng tư (cạnh dữ liệu, <reports>/observability/<key>/): reference.json, history.json (histogram, min/max);
  - công khai (results/observability/pipeline/<key>.json): kiểm tra, nguyên nhân, tác động; số ca nhỏ được che.

MIMIC-IV là dữ liệu tĩnh với ngày đã dịch, nên "độ tươi mới" của lô được đo so với lô đã phát hành gần nhất
(lô mới có ca mới nhất cũ hơn quá max_data_age_hours là đang xử lý lại ảnh chụp cũ). Cảnh báo trễ lịch chỉ bật khi
đặt pipeline_run.schedule_minutes trong configs/data_slos.yaml.

Bộ giám sát tự lỗi thì lô KHÔNG bị chặn (cổng chất lượng và kiểm tra rò rỉ vẫn giữ vai trò chặn), nhưng lượt chạy
mang trạng thái ERROR để người vận hành thấy.
"""
from __future__ import annotations

import json
import os
import re
import tempfile
import time
import traceback
import uuid
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import pandas as pd

from observability.contract import ROOT, Contract
from observability.diagnose import diagnose, impact, remediate
from observability.monitor import FAIL, PASS, PILLARS, Monitor, Reference, alerts, load_slos
from observability.profile import profile_pandas, profile_spark

PUBLIC_DIR = ROOT / "results/observability/pipeline"
MAX_RUNS = 50
EXIT_BLOCKED = 3
PATIENT_COUNT_CHECKS = {"duplicate_keys": "duplicate_load", "prediction_time_offset": "time_window_error",
                        "label_invalid": "label_join_error", "key_nulls": None}


def batch_key(task: str, sample_frac: float | None = None, synthetic: bool | None = None) -> str:
    """Mỗi loại lô có mốc tham chiếu riêng: chạy mẫu 1% không được so với toàn bộ dữ liệu."""
    synthetic = os.getenv("HG_SMOKE") == "1" if synthetic is None else synthetic
    return task.lower() + (f"_sample_{sample_frac}" if sample_frac else "") + ("_synthetic" if synthetic else "")


def private_base(cfg: dict) -> str:
    p = cfg["paths"]
    gold = p.get("gold", "s3a://heartguard-mimic-group11/gold").rstrip("/")
    return p.get("reports", gold.rsplit("/gold", 1)[0] + "/reports").rstrip("/") + "/observability"


class JsonStore:
    """Đọc/ghi JSON ở thư mục cục bộ, hoặc qua Hadoop FileSystem khi đường dẫn có scheme (s3a://, file://)."""

    def __init__(self, base: str | Path, spark=None):
        self.base = str(base).rstrip("/")
        self.spark = spark

    def _fs(self, path: str):
        j = self.spark._jvm.org.apache.hadoop.fs.Path(path)
        return j, j.getFileSystem(self.spark._jsc.hadoopConfiguration())

    def read(self, rel: str) -> Any | None:
        path = f"{self.base}/{rel}"
        if "://" not in path:
            p = Path(path)
            return json.loads(p.read_text(encoding="utf-8")) if p.exists() else None
        j, fs = self._fs(path)
        if not fs.exists(j):
            return None
        return json.loads(self.spark.read.text(path, wholetext=True).first()[0])

    def write(self, rel: str, obj: Any) -> None:
        path, text = f"{self.base}/{rel}", json.dumps(obj, ensure_ascii=False)
        if "://" not in path:
            _write_local(Path(path), text)
            return
        j, fs = self._fs(path)
        out = fs.create(j, True)
        try:
            out.write(bytearray(text.encode("utf-8")))
        finally:
            out.close()


def _write_local(p: Path, text: str) -> None:
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_name(p.name + ".tmp")
    tmp.write_text(text, encoding="utf-8")
    os.replace(tmp, p)


def reference_to_dict(ref: Reference) -> dict:
    return {"task": ref.contract.task, "edges": ref.edges, "profile": ref.profile, "rows_median": ref.rows_median,
            "psi_null": {str(k): v for k, v in ref.psi_null.items()}, "stage_rows": ref.stage_rows}


def reference_from_dict(d: dict) -> Reference:
    return Reference(contract=Contract.load(d["task"]), edges=d["edges"], profile=d["profile"],
                     rows_median=d["rows_median"], psi_null={int(k): v for k, v in d["psi_null"].items()},
                     stage_rows=d.get("stage_rows", {}))


def _ship_module(spark) -> None:
    """Cụm nhiều máy: gửi package observability tới executor (chạy local thì executor đã thấy mã nguồn)."""
    if spark.sparkContext.master.startswith("local"):
        return
    z = Path(tempfile.mkdtemp()) / "observability.zip"
    with zipfile.ZipFile(z, "w") as f:
        for p in (ROOT / "observability").glob("*.py"):
            f.write(p, f"observability/{p.name}")
    spark.sparkContext.addPyFile(str(z))


def _profile(data, contract: Contract, edges: dict) -> dict:
    if isinstance(data, pd.DataFrame):
        return profile_pandas(data, contract, edges)
    _ship_module(data.sparkSession)
    return profile_spark(data, contract, edges)


def _fit_reference(data, contract: Contract, slos: dict, stage_rows: dict) -> tuple[Reference, dict]:
    """Biên histogram và ngưỡng PSI null học trên tối đa max_fit_rows dòng; hồ sơ và số dòng lấy từ toàn bộ lô."""
    cap = int(slos["reference"].get("max_fit_rows", 40_000))
    if isinstance(data, pd.DataFrame):
        pdf = data if len(data) <= cap else data.sample(cap, random_state=42)
    else:
        n = data.count()
        pdf = (data if n <= cap else data.sample(False, min(1.0, cap / n), 42)).toPandas()
    ref = Reference.fit([pdf], contract, slos, sizes=[len(pdf)])
    prof = _profile(data, contract, ref.edges)
    ref.profile, ref.rows_median = prof, float(prof["rows"])
    ref.stage_rows = {k: float(v) for k, v in stage_rows.items()}
    return ref, prof


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _base_record(task: str, version: str | None, steps: list[dict], slos: dict) -> dict:
    run = slos.get("pipeline_run") or {}
    sched = run.get("schedule_minutes")
    limit = sched + slos["slos"]["freshness"]["max_delay_minutes"] if sched else None
    return {"run_id": datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ") + "-" + uuid.uuid4().hex[:6],
            "task": task.upper(), "data_version": version, "started_at": _now(), "steps": steps,
            "max_gap_minutes": limit, "rows": None, "checks": [], "causes": [], "blocked": False}


def assess(data, *, task: str, store: JsonStore, steps: list[dict], stage_rows: dict | None = None,
           version: str | None = None, new_baseline: bool = False, slos: dict | None = None) -> dict:
    """Chấm một lô Gold (Spark hoặc pandas). Trả {"record": bản ghi nhật ký, "blocked": bool, "_state": ...}."""
    slos = slos or load_slos()
    rec = _base_record(task, version, steps, slos)
    state: dict = {}
    try:
        contract = Contract.load(task.lower())
        stage_rows = stage_rows or {}
        manifest = {"status": "OK", "steps": steps, "stage_rows": stage_rows}
        t0 = time.perf_counter()
        saved = None if new_baseline else store.read("reference.json")
        history = [] if saved is None else (store.read("history.json") or [])
        if saved is None:
            ref, prof = _fit_reference(data, contract, slos, stage_rows)
        else:
            ref = reference_from_dict(saved)
            prof = _profile(data, contract, ref.edges)
        mon = Monitor(ref, slos)
        mon.history = history[-(slos["reference"]["window_batches"] - 1):]
        last = history[-1].get("max_admittime") if history else None
        checks = mon.evaluate(prof, manifest, pd.Timestamp(last) if last else None)
        t1 = time.perf_counter()
        causes = []
        for h in diagnose(checks, prof, ref, manifest):
            imp = impact(h, prof, ref)
            causes.append({**{k: h[k] for k in ("cause", "title", "evidence", "stage", "score")},
                           "columns": h["columns"][:20], "impact": imp, "remediation": remediate(h)})
        t2 = time.perf_counter()
        # Chỉ cảnh báo (WARN) thì không chặn: SLO khối lượng khai báo lệch 25–40% là mức cảnh báo.
        blocked = any(c["status"] == FAIL for c in checks) and any(c["impact"]["block_publish"] for c in causes)
        status = "BLOCKED" if blocked else "BASELINE" if saved is None else "WARN" if alerts(checks) else "PASS"
        rec.update(rows=prof["rows"], reference_rows=ref.rows_median, engine=prof.get("engine", "pandas"),
                   checks=checks, causes=causes, blocked=blocked, status=status,
                   detect_seconds=round(t1 - t0, 3), diagnose_seconds=round(t2 - t1, 3))
        state = {"reference": reference_to_dict(ref) if saved is None else None, "profile": prof, "history": history}
    except Exception as e:  # noqa: BLE001
        traceback.print_exc()
        rec.update(status="ERROR", error=f"{type(e).__name__}: {str(e).splitlines()[0][:300] if str(e) else ''}")
    for line in describe(rec):
        print(line)
    return {"record": rec, "blocked": rec["blocked"], "_state": state}


def finalize(result: dict, *, store: JsonStore, key: str, published: bool, quality_status: str | None = None,
             public_dir: Path | None = None, threshold: int = 10) -> dict:
    """Gọi sau khi đã quyết định phát hành. Chỉ lô được phát hành mới trở thành tham chiếu/cửa sổ trượt."""
    rec, state = result["record"], result["_state"]
    rec.update(published=bool(published), quality_status=quality_status, finished_at=_now())
    if published and state:
        try:
            if state["reference"] is not None:
                store.write("reference.json", state["reference"])
            keep = max(int(load_slos()["reference"]["window_batches"]), 2)
            store.write("history.json", (state["history"] + [state["profile"]])[-keep:])
        except Exception as e:  # noqa: BLE001
            traceback.print_exc()
            rec["error"] = f"không lưu được mốc tham chiếu: {type(e).__name__}"
    return append_public(rec, key, public_dir, threshold)


def step_failure(task: str, key: str, steps: list[dict], *, version: str | None = None,
                 public_dir: Path | None = None) -> dict:
    """Một bước dừng giữa chừng: ghi sự cố pipeline_failure kèm tác động và cách khắc phục."""
    slos = load_slos()
    rec = _base_record(task, version, steps, slos)
    contract = Contract.load(task.lower())
    ref = Reference(contract=contract, edges={}, profile={"rows": 0, "num": {}}, rows_median=1.0)
    manifest = {"status": "FAILED", "steps": steps}
    prof = {"rows": 0, "num": {}, "dup_keys": 0}
    t0 = time.perf_counter()
    checks = Monitor(ref, slos)._pipeline(manifest, slos["slos"]["pipeline"])
    t1 = time.perf_counter()
    causes = []
    for h in diagnose(checks, prof, ref, manifest):
        imp = {**impact(h, prof, ref), "rows_affected": None, "rows_share": None}
        causes.append({**{k: h[k] for k in ("cause", "title", "evidence", "stage", "score", "columns")},
                       "impact": imp, "remediation": remediate(h)})
    rec.update(status="BLOCKED", blocked=True, published=False, quality_status=None, checks=checks, causes=causes, finished_at=_now(),
               detect_seconds=round(t1 - t0, 3), diagnose_seconds=round(time.perf_counter() - t1, 3))
    for line in describe(rec):
        print(line)
    return append_public(rec, key, public_dir)


def redact(rec: dict, threshold: int = 10) -> dict:
    """Che số ca nhỏ hơn ngưỡng trước khi ghi vào results/ (quy định ô nhỏ của dự án)."""
    r = json.loads(json.dumps(rec, default=float))
    small = lambda v: isinstance(v, (int, float)) and not isinstance(v, bool) and 0 < v < threshold  # noqa: E731
    hide = set()
    for c in r["checks"]:
        if c["check"].split("@")[0] in PATIENT_COUNT_CHECKS and small(c["observed"]):
            c["observed"] = f"<{threshold}"
            hide.add(PATIENT_COUNT_CHECKS[c["check"].split("@")[0]])
    for c in r["causes"]:
        if c["cause"] in hide:
            c["evidence"] = re.sub(r"^\d+", f"<{threshold}", c["evidence"])
        if small(c["impact"].get("rows_affected")):
            c["impact"].update(rows_affected=f"<{threshold}", rows_share=None)
    if small(r.get("rows")):
        r["rows"] = f"<{threshold}"
    return r


def append_public(rec: dict, key: str, public_dir: Path | None = None, threshold: int = 10) -> dict:
    p = Path(public_dir or PUBLIC_DIR) / f"{key}.json"
    doc = json.loads(p.read_text(encoding="utf-8")) if p.exists() else {"key": key, "task": rec["task"], "runs": []}
    r = redact(rec, threshold)
    doc["runs"] = (doc["runs"] + [r])[-MAX_RUNS:]
    _write_local(p, json.dumps(doc, ensure_ascii=False, indent=1) + "\n")
    print(f"[giám sát] nhật ký → {p}")
    return r


def pillar_status(checks: list[dict]) -> dict[str, str]:
    """Trạng thái xấu nhất của từng trụ cột; trụ cột không có kiểm tra nào thì N/A."""
    rank = {PASS: 0, "WARN": 1, FAIL: 2}
    out = {}
    for p in PILLARS:
        st = [c["status"] for c in checks if c["pillar"] == p]
        out[p] = max(st, key=rank.__getitem__) if st else "N/A"
    return out


def describe(rec: dict) -> list[str]:
    if rec["status"] == "ERROR":
        return [f"[giám sát] ERROR — bộ giám sát lỗi, lô không bị chặn vì lý do này: {rec['error']}"]
    head = " · ".join(f"{k}={v}" for k, v in pillar_status(rec["checks"]).items())
    out = [f"[giám sát] {rec['task']} {rec['status']} — {head}"]
    for c in rec["causes"][:3]:
        out.append(f"[giám sát]   {c['impact']['severity']}: {c['title']} ({c['evidence']})")
        out.append(f"[giám sát]     khắc phục: {'; '.join(c['remediation'])}")
    return out
