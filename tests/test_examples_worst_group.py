"""Ba ca mẫu SHAP và phân tích nhóm hiệu chuẩn kém nhất (O4.7, O6.6)."""
from __future__ import annotations

import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

from ml.common.runner import make_preprocessor

from trustworthy_ai.explain import example_cases
from trustworthy_ai.subgroup import subgroup_table, worst_group_analysis


def _data(n=1200, seed=0):
    rng = np.random.default_rng(seed)
    X = pd.DataFrame({"age": rng.normal(70, 10, n), "bun_max": rng.normal(30, 10, n), "sodium_min": rng.normal(137, 4, n)})
    z = -3 + 0.05 * (X["age"] - 70) + 0.06 * (X["bun_max"] - 30)
    y = (rng.random(n) < 1 / (1 + np.exp(-z))).astype(int).to_numpy()
    return X, y


def test_example_cases_use_out_of_fold_models_and_hide_values():
    X, y = _data()
    folds = np.arange(len(y)) % 5
    models, p = [], np.zeros(len(y))
    for k in range(5):
        m = Pipeline([("prep", make_preprocessor(list(X.columns), [])), ("model", LogisticRegression())]).fit(X[folds != k], y[folds != k])
        models.append(m)
        p[folds == k] = m.predict_proba(X[folds == k])[:, 1]
    thr = float(np.quantile(p, 0.9))
    cases = example_cases(models, folds, X, y, p, thr, background=X.sample(200, random_state=0), top_k=3)
    kinds = {c["kind"] for c in cases}
    assert {"TP", "TN", "FN"} <= kinds
    fn = next(c for c in cases if c["kind"] == "FN")
    assert fn["label"] == 1 and fn["calibrated_probability"] < thr
    for c in cases:                               # không lộ giá trị đặc trưng của bệnh nhân
        assert all(set(f) == {"feature", "shap", "direction", "missing"} for f in c["top_features"])


def test_worst_group_recalibration_moves_oe_towards_one():
    rng = np.random.default_rng(1)
    n = 4000
    g = pd.DataFrame({"nhom": np.where(rng.random(n) < 0.3, "A", "B")})
    p = np.full(n, 0.10)
    y = np.where(g["nhom"] == "A", rng.random(n) < 0.20, rng.random(n) < 0.10).astype(int)  # nhóm A bị dự đoán thấp
    folds = np.arange(n) % 5
    table = subgroup_table(g, y, p, np.arange(n), threshold=0.15, n_boot=0)
    w = worst_group_analysis(g, y, p, folds, None, table)
    assert w["group"] == "A"
    assert abs(np.log(w["after_group_recalibration"]["oe_ratio"])) < abs(np.log(w["before"]["oe_ratio"]))
