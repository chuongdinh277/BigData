"""Ghi kết cục thật và giám sát drift dữ liệu + drift mô hình trên các dự đoán đã phục vụ (cổng quản trị)."""
from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..auth import require_admin
from ..db import Prediction, PredictionOutcome, get_session
from ..monitoring import monitoring_report
from ..registry import is_demo_version, registry
from ..schemas import OutcomeBulk, OutcomeIn, Task
from .predict import _clean

router = APIRouter(tags=["giám sát"], dependencies=[Depends(require_admin)])


def _upsert(db: Session, pred: Prediction, label: int, by: str, note: str | None = None) -> bool:
    """Ghi hoặc sửa kết cục; trả True nếu là bản ghi mới."""
    o = pred.outcome
    if o is None:
        db.add(PredictionOutcome(prediction_id=pred.id, label=label, recorded_by=by, note=note))
        return True
    o.label, o.recorded_by, o.note = label, by, note
    return False


@router.put("/predictions/{prediction_id}/outcome")
def set_outcome(prediction_id: int, body: OutcomeIn, db: Session = Depends(get_session)):
    """Ghi kết cục thật (khi biết) cho một dự đoán. Ghi lại lần nữa sẽ sửa bản ghi cũ."""
    p = db.get(Prediction, prediction_id)
    if p is None:
        raise HTTPException(404, "Không có dự đoán này")
    created = _upsert(db, p, body.label, body.recorded_by, body.note)
    db.commit()
    return {"prediction_id": p.id, "label": body.label, "recorded_by": body.recorded_by, "created": created}


@router.post("/outcomes")
def set_outcomes(body: OutcomeBulk, db: Session = Depends(get_session)):
    """Nhập kết cục theo lô (ví dụ cuối ngày từ hệ thống ra viện / theo dõi 30–90 ngày)."""
    ids = [i.prediction_id for i in body.items]
    preds = {p.id: p for p in db.scalars(select(Prediction).where(Prediction.id.in_(ids)))}
    created = updated = 0
    missing = []
    for it in body.items:
        p = preds.get(it.prediction_id)
        if p is None:
            missing.append(it.prediction_id)
            continue
        if _upsert(db, p, it.label, body.recorded_by):
            created += 1
        else:
            updated += 1
    db.commit()
    return {"created": created, "updated": updated, "not_found": missing[:50], "n_not_found": len(missing)}


@lru_cache(maxsize=16)
def _baseline(bundle_dir: str) -> dict | None:
    """Mức nền hiệu năng: dev OOF (đã hiệu chuẩn) trong metrics.json của gói. Không dùng số test."""
    path = Path(bundle_dir) / "metrics.json"
    if not path.exists():
        return None
    dev = json.loads(path.read_text(encoding="utf-8")).get("dev_oof") or {}
    keys = ("n", "positive_rate", "roc_auc", "pr_auc", "brier", "ece", "oe_ratio", "mean_predicted")
    return {k: dev.get(k) for k in keys} if dev else None


@router.get("/monitoring/{task}")
def monitoring(task: Task, mode: str = Query("batch", pattern="^(batch|day)$"),
               size: int = Query(200, ge=30, le=5000), last: int = Query(5000, ge=30, le=50000),
               db: Session = Depends(get_session)):
    """Drift dữ liệu (PSI, không cần nhãn) và drift mô hình (cần kết cục thật) theo từng cửa sổ dự đoán.

    Chỉ xét dự đoán của phiên bản mô hình ĐANG phục vụ (tham chiếu drift và mức nền thuộc về phiên bản đó).
    """
    m = registry.get(task)
    if m is None:
        raise HTTPException(503, f"Mô hình {task} chưa nạp")
    q = (select(Prediction).where(Prediction.task == task, Prediction.model_version == m.model_version)
         .order_by(Prediction.id.desc()).limit(last))
    rows = list(reversed(list(db.scalars(q))))
    labels = dict(db.execute(select(PredictionOutcome.prediction_id, PredictionOutcome.label)
                             .where(PredictionOutcome.prediction_id.in_([r.id for r in rows]))).all()) if rows else {}
    other = db.scalar(select(Prediction.id).where(Prediction.task == task,
                                                  Prediction.model_version != m.model_version).limit(1))
    baseline = _baseline(str(m.dir))
    rep = monitoring_report(m, rows, labels, baseline, mode=mode, size=size)
    return _clean({"task": task, "model_version": m.model_version, "demo": is_demo_version(m.model_version),
                   "baseline": baseline, "other_versions_excluded": other is not None, **rep})
