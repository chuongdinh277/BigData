"""Kiểm thử logic giám sát drift trực tuyến (backend/app/monitoring.py), không cần API hay Spark."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

import numpy as np
import pandas as pd

from backend.app.monitoring import (infer_reference_n, make_windows, model_drift, psi_null_threshold, worst)
from trustworthy_ai.drift import DriftReference

BASE = {"roc_auc": 0.80, "pr_auc": 0.30, "positive_rate": 0.10}


def test_null_threshold_shrinks_with_sample_and_grows_with_reference_noise():
    props = [0.1] * 10
    small, big = psi_null_threshold(props, 50), psi_null_threshold(props, 2000)
    assert small > big > 0
    # tham chiếu hữu hạn thêm nhiễu → ngưỡng hai mẫu cao hơn ngưỡng một mẫu
    assert psi_null_threshold(props, 200, n_ref=300) > psi_null_threshold(props, 200)


def test_infer_reference_n_recovers_sample_size():
    rng = np.random.default_rng(0)
    X = pd.DataFrame({"a": rng.normal(size=437), "b": np.where(rng.random(437) < .3, np.nan, rng.normal(size=437)),
                      "c": rng.choice(["x", "y", "z"], 437)})
    assert infer_reference_n(DriftReference.fit(X).spec) == 437


def test_model_drift_detects_miscalibration_not_noise():
    rng = np.random.default_rng(1)
    p = np.clip(rng.beta(2, 18, 2000), 0.01, 0.9)
    ok = model_drift(rng.random(2000) < p, p, None)          # nhãn sinh đúng từ p: hiệu chuẩn tốt
    assert ok["status"] in ("ỔN ĐỊNH", "THEO DÕI") and abs(ok["oe_ratio"] - 1) < 0.2
    bad = model_drift(rng.random(2000) < np.clip(2.5 * p, 0, 1), p, None)   # biến cố thật gấp 2.5 lần dự đoán
    assert bad["status"] == "CẢNH BÁO" and bad["oe_z"] > 3 and bad["oe_ratio"] > 1.8


def test_model_drift_detects_lost_discrimination():
    rng = np.random.default_rng(2)
    p = np.full(1000, 0.10) + rng.normal(0, 0.02, 1000)
    y = rng.random(1000) < 0.10                               # nhãn không còn liên quan tới điểm: AUC ≈ 0.5
    r = model_drift(y, p, BASE)
    assert r["discrimination_checked"] and r["status"] == "CẢNH BÁO"
    assert any("ROC-AUC" in x for x in r["reasons"])


def test_model_drift_needs_enough_labels():
    assert model_drift([1, 0] * 5, [0.5] * 10, BASE)["status"] == "CHƯA ĐỦ NHÃN"
    # đủ nhãn nhưng chỉ 0 ca dương: không so ROC/PR-AUC
    r = model_drift([0] * 40, [0.01] * 40, BASE)
    assert r["discrimination_checked"] is False


def test_windows_and_worst():
    t0 = datetime(2026, 12, 1, tzinfo=timezone.utc)
    created = [t0 + timedelta(hours=10 * i) for i in range(7)]
    assert [len(i) for _, i in make_windows(created, "batch", 3)] == [3, 3, 1]
    assert [d for d, _ in make_windows(created, "day", 0)] == ["2026-12-01", "2026-12-02", "2026-12-03"]
    assert worst("ỔN ĐỊNH", "CHƯA ĐỦ NHÃN", "THEO DÕI") == "THEO DÕI"
    assert worst("THEO DÕI", "CẢNH BÁO") == "CẢNH BÁO"
