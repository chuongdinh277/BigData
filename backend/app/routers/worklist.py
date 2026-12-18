"""Danh sách ưu tiên hằng ngày: chấm điểm CẢ LÔ bệnh nhân (CSV) và chỉ ra những ca nên xem trước trong năng lực có hạn.

Đây là cách hệ thống được dùng thật mỗi ngày: đầu ca, khoa xuất danh sách bệnh nhân (P1: nhập viện 24h qua;
P2/P3: chuẩn bị xuất viện hôm nay) thành CSV → tải lên → nhận danh sách xếp hạng → người duyệt xem K ca đầu.

Thứ tự xếp TRÙNG với hàng đợi theo năng lực đã kiểm chứng trên tập test ở lượt V2 (trustworthy_ai.review.capacity_queue):
ca có cờ review trước, theo mức ưu tiên 1 → 3 rồi xác suất đã hiệu chuẩn giảm dần; ca không cờ xếp sau theo xác suất.
Nhờ vậy web trích được bằng chứng thật: "xem X% ca thì bắt được Y% ca có biến cố" (results/trust/<task>/results.json).

Chỉ ca TRONG năng lực mới vào hàng đợi review (không làm ngập hàng đợi: V2 cho thấy 50–82% ca có cờ).
Cột không thuộc lược đồ (họ tên, mã hồ sơ…) bị bỏ qua và KHÔNG lưu.
"""
from __future__ import annotations

import io
import math
import re
import uuid

import pandas as pd
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from fastapi.responses import Response
from sqlalchemy.orm import Session

from ..db import get_session
from ..schemas import Task
from ..demo_cases import demo_cases
from .predict import _clean, _label_explanation, _model, store_prediction
from .system import _results

router = APIRouter(tags=["danh sách ưu tiên"])

MAX_ROWS = 5000
MAX_BYTES = 20 * 1024 * 1024
ID_COLS = ("case_id", "ma_ca", "id")
_ID_OK = re.compile(r"[^A-Za-z0-9_.\-]+")


def _validated_capture(task: str, capacity: float) -> dict | None:
    """Bằng chứng từ tập test V2 ở mức năng lực gần nhất (None nếu chưa có kết quả thật)."""
    try:
        rows = _results(task).get("capacity_queue_test") or []
    except HTTPException:
        return None
    if not rows:
        return None
    best = min(rows, key=lambda r: abs(r["capacity"] - capacity))
    return {"capacity": best["capacity"], "positives_captured_share": best["positives_captured_share"],
            "positive_rate_reviewed": best["positive_rate_reviewed"],
            "positive_rate_not_reviewed": best["positive_rate_not_reviewed"], "source": "tập test V2 (mở một lần)"}


def _read_csv(body: bytes) -> pd.DataFrame:
    if not body:
        raise HTTPException(422, "Chưa gửi file CSV")
    if len(body) > MAX_BYTES:
        raise HTTPException(413, "File lớn hơn 20 MB")
    try:
        text = body.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = body.decode("cp1258", errors="replace")   # Excel tiếng Việt cũ
    try:
        df = pd.read_csv(io.StringIO(text), sep=None, engine="python")   # tự nhận , hoặc ; (Excel VN dùng ;)
    except Exception as e:  # noqa: BLE001
        raise HTTPException(422, f"Không đọc được CSV: {e}") from e
    if df.empty:
        raise HTTPException(422, "File không có dòng dữ liệu nào")
    if len(df) > MAX_ROWS:
        raise HTTPException(413, f"Tối đa {MAX_ROWS} ca mỗi lần (file có {len(df)})")
    df.columns = [str(c).strip() for c in df.columns]
    return df


@router.get("/worklist/{task}/template")
def template(task: Task):
    """File CSV mẫu: đủ cột mô hình cần, kèm 4 ca demo. Khoa điền dữ liệu theo đúng cột này."""
    m = _model(task)
    cols = [c for c in m.schema["features"] if not c.endswith("_missing") or c == "vitals_missing"]
    rows = [{"case_id": c["case_id"], **c["features"]} for c in demo_cases(task)]
    csv = pd.DataFrame(rows).reindex(columns=["case_id", *cols]).to_csv(index=False)
    return Response("﻿" + csv, media_type="text/csv; charset=utf-8",
                    headers={"Content-Disposition": f'attachment; filename="mau_danh_sach_{task}.csv"'})


@router.post("/worklist/{task}")
async def worklist(task: Task, request: Request, capacity: float = Query(0.10, gt=0, le=1),
                   save: bool = True, db: Session = Depends(get_session)):
    """Thân request là file CSV (mỗi dòng một ca, cột = tên đặc trưng; cột `case_id` tuỳ chọn)."""
    m = _model(task)
    df = _read_csv(await request.body())
    feats = set(m.schema["features"])
    id_col = next((c for c in ID_COLS if c in df.columns), None)
    used = [c for c in df.columns if c in feats]
    ignored = [c for c in df.columns if c not in feats and c != id_col]
    if not used:
        raise HTTPException(422, {"message": "Không có cột nào khớp lược đồ đầu vào. Tải file CSV mẫu để xem tên cột.",
                                  "columns": list(df.columns)[:30]})
    ids = []
    for i, v in enumerate(df[id_col] if id_col else [None] * len(df)):
        cid = _ID_OK.sub("-", str(v)).strip("-")[:64] if v is not None and str(v) != "nan" else ""
        ids.append(cid or f"row-{i + 1}")
    sub = df[used].astype(object).where(df[used].notna(), None)
    records = [{k: (None if isinstance(v, float) and not math.isfinite(v) else v) for k, v in r.items()}
               for r in sub.to_dict(orient="records")]

    res = [_clean(r) for r in m.predict(records, explain=False)]
    pri = [r["review"]["priority"] if r["review"]["flag"] else 9 for r in res]
    order = sorted(range(len(res)), key=lambda i: (pri[i], -res[i]["calibrated_probability"]))
    k = max(1, int(round(capacity * len(res))))
    top = order[:k]
    rank_of = {i: n for n, i in enumerate(order, 1)}
    # Giải thích SHAP chỉ cho ca trong năng lực (người duyệt sẽ mở các ca này)
    for i, r in zip(top, m.predict([records[i] for i in top], explain=True, top_k=5)):
        res[i]["explanation"] = _clean(_label_explanation(r))["explanation"]

    batch_id = uuid.uuid4().hex[:10]
    in_cap = set(top)
    pred_ids, review_ids = {}, {}
    if save:
        for i, r in enumerate(res):
            r["batch"] = {"id": batch_id, "rank": rank_of[i], "in_capacity": i in in_cap}
            row, rid = store_prediction(db, task, ids[i], records[i], r, enqueue=i in in_cap,
                                        note=f"Danh sách ưu tiên {batch_id}: hạng {rank_of[i]}/{len(res)}, "
                                             f"trong năng lực {k} ca")
            pred_ids[i], review_ids[i] = row.id, rid
        db.commit()

    p = [r["calibrated_probability"] for r in res]
    exp_all, exp_top = sum(p), sum(p[i] for i in top)
    rows = []
    for rank, i in enumerate(order, 1):
        r = res[i]
        rows.append({"rank": rank, "case_id": ids[i], "prediction_id": pred_ids.get(i), "review_id": review_ids.get(i),
                     "in_capacity": i in in_cap, "calibrated_probability": r["calibrated_probability"],
                     "risk_level": r["risk_level"], "priority": r["review"]["priority"] if r["review"]["flag"] else None,
                     "reasons": r["review"]["reasons"], "conformal_set": r.get("conformal_set"),
                     "n_missing": len(r["input_quality"]["missing_fields"]),
                     "top_features": (r.get("explanation") or {}).get("top_features")})
    return {"task": task, "model_version": m.model_version, "batch_id": batch_id if save else None, "saved": save,
            "n": len(res), "capacity": capacity, "k": k,
            "n_flagged": sum(1 for x in pri if x < 9), "n_high": sum(1 for r in res if r["risk_level"] == "HIGH"),
            "expected_events_total": round(exp_all, 2), "expected_events_in_capacity": round(exp_top, 2),
            "expected_capture_share": round(exp_top / exp_all, 4) if exp_all else None,
            "validated_capture": _validated_capture(task, capacity),
            "columns_used": len(used), "columns_expected": len(feats), "ignored_columns": ignored[:30],
            "rows": rows}
