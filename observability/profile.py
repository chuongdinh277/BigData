"""Hồ sơ (profile) của một lô Gold: mọi đại lượng đều là tổng cộng dồn được, nên gộp được nhiều lô
(cửa sổ trượt) và tính được bằng một lượt quét — trên pandas hoặc trên Spark cho bảng lớn.

Hồ sơ không chứa dòng bệnh nhân: chỉ số đếm, tổng, min/max và histogram trên biên của tham chiếu.
"""
from __future__ import annotations

from typing import Any

import numpy as np
import pandas as pd

from observability.contract import Contract

NUM_KINDS = "iufb"


def _kind(dtype) -> str:
    k = np.dtype(dtype).kind if not isinstance(dtype, pd.CategoricalDtype) else "O"
    if k in "iub":
        return "int"
    if k == "f":
        return "double"
    if k == "M":
        return "timestamp"
    return "string"


def fit_edges(df: pd.DataFrame, columns: list[str], n_bins: int = 10) -> dict[str, list[float]]:
    """Biên histogram = phân vị của dữ liệu tham chiếu (bỏ trùng)."""
    edges = {}
    for c in columns:
        if c not in df:
            continue
        v = pd.to_numeric(df[c], errors="coerce").dropna().to_numpy()
        if len(v) == 0:
            edges[c] = []
            continue
        e = np.unique(np.quantile(v, np.linspace(0, 1, n_bins + 1)[1:-1]))
        edges[c] = e.tolist()
    return edges


def profile_pandas(df: pd.DataFrame, contract: Contract, edges: dict[str, list[float]] | None = None,
                   batch_time: pd.Timestamp | None = None) -> dict[str, Any]:
    edges = edges or {}
    prof: dict[str, Any] = {"rows": int(len(df)), "columns": {c: _kind(t) for c, t in df.dtypes.items()},
                            "num": {}, "cat": {}}
    pk = [k for k in contract.primary_key if k in df]
    prof["key_nulls"] = int(df[pk].isna().any(axis=1).sum()) if pk else 0
    prof["dup_keys"] = int(df.duplicated(pk).sum()) if pk else 0
    if "admittime" in df:
        t = pd.to_datetime(df["admittime"], errors="coerce")
        prof["max_admittime"] = None if t.isna().all() else t.max().isoformat()
    if contract.task == "p1" and {"admittime", "prediction_time"} <= set(df.columns):
        a = pd.to_datetime(df["admittime"], errors="coerce")
        p = pd.to_datetime(df["prediction_time"], errors="coerce")
        prof["bad_prediction_time"] = int(((p - a) != pd.Timedelta(hours=24)).sum())
    if contract.label in df:
        y = pd.to_numeric(df[contract.label], errors="coerce")
        valid = y.isin([0, 1])
        prof["label"] = {"n": int(valid.sum()), "pos": int(y[valid].sum()), "invalid": int((~valid).sum())}
    for c in contract.numeric():
        if c not in df or c == contract.label:
            continue
        s = pd.to_numeric(df[c], errors="coerce")
        v = s.dropna().to_numpy(dtype=float)
        e = np.asarray(edges.get(c, []), dtype=float)
        hist = np.bincount(np.searchsorted(e, v, side="left"), minlength=len(e) + 1).tolist() if len(v) else [0] * (len(e) + 1)
        lo, hi = contract.ranges.get(c, (-np.inf, np.inf))
        prof["num"][c] = {"n": int(len(v)), "null": int(s.isna().sum()), "sum": float(v.sum()),
                          "sumsq": float((v ** 2).sum()), "min": float(v.min()) if len(v) else None,
                          "max": float(v.max()) if len(v) else None,
                          "oor": int(((v < lo) | (v > hi)).sum()), "hist": hist + [int(s.isna().sum())]}
    for c in contract.categorical():
        if c in df:
            prof["cat"][c] = {str(k): int(v) for k, v in df[c].astype("string").fillna("<NA>").value_counts().items()}
    if batch_time is not None:
        prof["batch_time"] = pd.Timestamp(batch_time).isoformat()
    return prof


def merge(profiles: list[dict]) -> dict:
    """Gộp các hồ sơ (cửa sổ trượt nhiều lô) — chỉ cộng các tổng."""
    out = {"rows": 0, "columns": profiles[-1]["columns"], "num": {}, "cat": {}, "key_nulls": 0, "dup_keys": 0}
    for p in profiles:
        out["rows"] += p["rows"]
        out["key_nulls"] += p.get("key_nulls", 0)
        out["dup_keys"] += p.get("dup_keys", 0)
        for c, d in p["num"].items():
            o = out["num"].setdefault(c, {"n": 0, "null": 0, "sum": 0.0, "sumsq": 0.0, "min": None, "max": None, "oor": 0,
                                          "hist": [0] * len(d["hist"])})
            for k in ("n", "null", "sum", "sumsq", "oor"):
                o[k] += d[k]
            if len(o["hist"]) == len(d["hist"]):
                o["hist"] = [a + b for a, b in zip(o["hist"], d["hist"])]
            o["min"] = d["min"] if o["min"] is None else (o["min"] if d["min"] is None else min(o["min"], d["min"]))
            o["max"] = d["max"] if o["max"] is None else (o["max"] if d["max"] is None else max(o["max"], d["max"]))
        for c, d in p["cat"].items():
            o = out["cat"].setdefault(c, {})
            for k, v in d.items():
                o[k] = o.get(k, 0) + v
        if "label" in p:
            o = out.setdefault("label", {"n": 0, "pos": 0, "invalid": 0})
            for k in o:
                o[k] += p["label"][k]
        if "bad_prediction_time" in p:
            out["bad_prediction_time"] = out.get("bad_prediction_time", 0) + p["bad_prediction_time"]
        if p.get("max_admittime"):
            out["max_admittime"] = max(out.get("max_admittime") or "", p["max_admittime"])
    return out


def profile_spark(sdf, contract: Contract, edges: dict[str, list[float]] | None = None,
                  engine: str = "auto") -> dict[str, Any]:
    """Cùng hồ sơ như profile_pandas, tính trên Spark cho bảng lớn.

    Hồ sơ là tổng cộng dồn được, nên mỗi partition tự tính hồ sơ con bằng numpy (mapInPandas, trao đổi qua Arrow)
    và driver chỉ gộp vài chục hồ sơ con bằng merge(). Một lượt quét dữ liệu cho mọi chỉ số; riêng khoá lặp giữa
    các partition cần một truy vấn distinct. Chi phí tuyến tính theo số dòng và chia đều cho các executor.

    engine: "arrow" (mapInPandas; cần Java 17 như EC2/EMR), "rdd" (mapPartitions, không cần Arrow, chậm hơn do
    tuần tự hoá từng dòng) hoặc "auto" (thử arrow, lỗi thì dùng rdd). Engine đã dùng ghi vào prof["engine"].
    """
    import json

    from pyspark.sql.types import NumericType, StringType, StructField, StructType, TimestampNTZType, TimestampType

    edges = edges or {}
    kinds = {f.name: ("double" if isinstance(f.dataType, NumericType) and f.dataType.typeName() in ("double", "float", "decimal")
                      else "int" if isinstance(f.dataType, NumericType)
                      else "timestamp" if isinstance(f.dataType, (TimestampType, TimestampNTZType)) else "string")
             for f in sdf.schema.fields}

    def part(it):
        for pdf in it:
            p = profile_pandas(pdf, contract, edges)
            p["max_admittime"] = p.get("max_admittime")
            yield pd.DataFrame({"p": [json.dumps(p)]})

    cols = sdf.columns

    def part_rdd(rows):
        pdf = pd.DataFrame.from_records([tuple(r) for r in rows], columns=cols)
        if len(pdf):
            yield json.dumps(profile_pandas(pdf, contract, edges))

    used = engine
    if engine in ("arrow", "auto"):
        try:
            parts = [json.loads(r["p"]) for r in
                     sdf.mapInPandas(part, StructType([StructField("p", StringType())])).collect()]
            used = "arrow"
        except Exception:
            if engine == "arrow":
                raise
            used = "rdd"
    if used == "rdd":
        parts = [json.loads(x) for x in sdf.rdd.mapPartitions(part_rdd).collect()]
    prof = merge(parts) if parts else profile_pandas(sdf.limit(0).toPandas(), contract, edges)
    prof["columns"] = kinds
    prof["engine"] = used
    pk = [k for k in contract.primary_key if k in kinds]
    prof["dup_keys"] = int(prof["rows"] - sdf.select(*pk).distinct().count()) if pk else 0
    return prof
