"""Độ bền khi thiếu dữ liệu: che dần nhóm thông tin đầu vào rồi đo hiệu năng giảm bao nhiêu.

Che một xét nghiệm = gán NULL cả first/min/max và bật cờ <lab>_missing = 1, đúng như khi bệnh nhân
thật sự không được làm xét nghiệm đó (không phải chỉ xóa một ô). Che sinh hiệu = NULL toàn bộ cột
sinh hiệu + vitals_missing = 1. Đánh giá bằng mô hình không thấy dòng đó (out-of-fold hoặc test).

Ba cơ chế thiếu:
  MCAR (các kịch bản cũ)        mỗi (ca, đơn vị) bị che ngẫu nhiên với xác suất `rate`, không phụ thuộc giá trị.
  MNAR (mnar_xet_nghiem_xau)    chỉ che khi giá trị nằm ở phần tư XẤU theo chiều y văn (vd creatinine cao, natri thấp):
                                thiếu phụ thuộc chính giá trị bị thiếu — kịch bản nguy hiểm nhất cho mô hình.
  top SHAP (top5_shap)          che ngẫu nhiên đúng 5 nhóm thông tin quan trọng nhất của mô hình.
Ngoài ra `imputation_comparison` so các cách xử lý thiếu (median + cờ, median không cờ, NaN gốc của cây, MICE).
"""
from __future__ import annotations

import numpy as np
import pandas as pd

from ml.common.config import SCHEMA

from .evaluation import calibration_stats, discrimination

LABS = SCHEMA["feature_columns"]["labs"]["items"]
VITALS = [c["name"] for c in SCHEMA["feature_columns"]["vitals_icu"] if c["name"] != "vitals_missing"]
OMR = [c["name"] for c in SCHEMA["feature_columns"]["history"] if c["name"].startswith("omr_")]

CORE_LABS = ["creatinine", "bun", "sodium", "potassium", "chloride", "bicarbonate", "anion_gap", "glucose",
             "hemoglobin", "hematocrit", "wbc", "platelet", "rdw"]
SPECIAL_LABS = [lab for lab in LABS if lab not in CORE_LABS]

# đơn vị che: tên → (cột giá trị, cột cờ thiếu)
def _units() -> dict[str, tuple[list[str], str | None]]:
    sufs = [s for s in SCHEMA["feature_columns"]["labs"]["suffixes"] if s != "_missing"]  # P2/P3 có thêm _last
    u = {f"lab:{lab}": ([f"{lab}{s}" for s in sufs], f"{lab}_missing") for lab in LABS}
    u["vitals"] = (VITALS, "vitals_missing")
    for c in OMR:
        u[f"omr:{c}"] = ([c], None)
    return u


UNITS = _units()
SCENARIOS = {
    "xet_nghiem_co_ban": [f"lab:{x}" for x in CORE_LABS],
    "xet_nghiem_dac_hieu": [f"lab:{x}" for x in SPECIAL_LABS],
    "sinh_hieu_icu": ["vitals"],
    "omr_ngoai_tru": [f"omr:{c}" for c in OMR],
    "tat_ca_ngau_nhien": list(UNITS),
}


def mask(X: pd.DataFrame, units: list[str], rate: float, rng: np.random.Generator) -> pd.DataFrame:
    """Mỗi (dòng, đơn vị) bị che độc lập với xác suất `rate`."""
    X = X.copy()
    for u in units:
        cols, flag = UNITS[u]
        cols = [c for c in cols if c in X.columns]
        if not cols:
            continue
        hit = rng.random(len(X)) < rate
        if not hit.any():
            continue
        X.loc[hit, cols] = np.nan
        if flag and flag in X.columns:
            X.loc[hit, flag] = 1
    return X


def _worst_direction(lab: str) -> int:
    from .explain import EXPECTED_DIRECTION
    return EXPECTED_DIRECTION.get(lab, (+1, ""))[0]


def mask_mnar(X: pd.DataFrame, units: list[str], rate: float, rng: np.random.Generator,
              bad_quantile: float = 0.25) -> pd.DataFrame:
    """MNAR: chỉ ca có giá trị XẤU (phần tư xấu nhất theo chiều y văn) mới có thể bị che, với xác suất `rate`.
    Ở rate = 100%, mọi giá trị bất thường đều biến mất: mô hình chỉ còn thấy ca 'bình thường' hoặc ca không làm."""
    X = X.copy()
    for u in units:
        if not u.startswith("lab:"):
            continue
        lab = u.split(":", 1)[1]
        cols, flag = UNITS[u]
        cols = [c for c in cols if c in X.columns]
        d = _worst_direction(lab)
        ref = f"{lab}_max" if d > 0 else f"{lab}_min"
        ref = ref if ref in X.columns else (cols[0] if cols else None)
        if ref is None:
            continue
        v = X[ref].to_numpy(float)
        if np.isnan(v).all():
            continue
        cut = np.nanquantile(v, 1 - bad_quantile if d > 0 else bad_quantile)
        bad = (~np.isnan(v)) & ((v >= cut) if d > 0 else (v <= cut))
        hit = bad & (rng.random(len(X)) < rate)
        if not hit.any():
            continue
        X.loc[hit, cols] = np.nan
        if flag and flag in X.columns:
            X.loc[hit, flag] = 1
    return X


MNAR_SCENARIOS = {"mnar_xet_nghiem_xau": [f"lab:{x}" for x in LABS]}


def units_for_families(families: list[str], k: int = 5) -> list[str]:
    """Đổi tên 'họ' SHAP (explain._family) sang đơn vị che ở đây; lấy k họ đầu tiên che được."""
    out = []
    for f in families:
        u = "vitals" if f == "sinh_hieu" else (f"lab:{f}" if f"lab:{f}" in UNITS else None)
        if u is None and f == "omr":
            out += [x for x in UNITS if x.startswith("omr:")]
            continue
        if u and u not in out:
            out.append(u)
        if len(out) >= k:
            break
    return out[:max(k, 0)] if out else []


def missingness_curve(predict, X: pd.DataFrame, y, rates=(0, .1, .25, .5, .75, 1.0), repeats=3, seed=42,
                      scenarios: dict | None = None, mnar_scenarios: dict | None = None) -> pd.DataFrame:
    """predict(X) → xác suất đã hiệu chỉnh. Trả bảng dài: scenario, rate, repeat, các chỉ số.
    `scenarios` che kiểu MCAR, `mnar_scenarios` che kiểu MNAR (mặc định: MNAR_SCENARIOS)."""
    scenarios = dict(scenarios or SCENARIOS)
    mnar = dict(MNAR_SCENARIOS if mnar_scenarios is None else mnar_scenarios)
    rows = []
    rng = np.random.default_rng(seed)
    for name, units in {**scenarios, **mnar}.items():
        masker = mask_mnar if name in mnar else mask
        for rate in rates:
            for r in range(1 if rate == 0 else repeats):
                p = predict(masker(X, units, rate, rng) if rate > 0 else X)
                d = discrimination(y, p)
                c = calibration_stats(y, p)
                rows.append({"scenario": name, "rate": rate, "repeat": r, "roc_auc": d["roc_auc"],
                             "pr_auc": d["pr_auc"], "brier": d["brier"], "ece": c["ece"], "oe_ratio": c["oe_ratio"]})
    return pd.DataFrame(rows)


def summarize_curve(curve: pd.DataFrame) -> pd.DataFrame:
    g = curve.groupby(["scenario", "rate"], as_index=False)[["roc_auc", "pr_auc", "brier", "ece", "oe_ratio"]].mean()
    base = g[g["rate"] == 0].set_index("scenario")
    g["pr_auc_drop_pct"] = g.apply(lambda r: 100 * (1 - r["pr_auc"] / base.loc[r["scenario"], "pr_auc"]), axis=1)
    g["roc_auc_drop"] = g.apply(lambda r: base.loc[r["scenario"], "roc_auc"] - r["roc_auc"], axis=1)
    return g


def missing_fraction(X: pd.DataFrame) -> pd.Series:
    """Tỷ lệ đơn vị thông tin bị thiếu của mỗi ca (xét nghiệm, sinh hiệu, OMR)."""
    parts = []
    for cols, flag in UNITS.values():
        if flag and flag in X.columns:
            parts.append(X[flag].fillna(1).astype(float))
        else:
            present = [c for c in cols if c in X.columns]
            if present:
                parts.append(X[present].isna().all(axis=1).astype(float))
    return pd.concat(parts, axis=1).mean(axis=1)


def imputation_comparison(pipe, X: pd.DataFrame, y, folds, mask_rate: float = 0.5, seed: int = 42,
                          strategies=("median_co", "median_khong_co", "nan_goc", "mice")) -> list[dict]:
    """So các cách xử lý dữ liệu thiếu bằng CV cùng fold (dự đoán ngoài fold, xác suất CHƯA hiệu chỉnh):

      median_co       median (học từ train) + giữ cờ _missing — cách đang dùng
      median_khong_co median, bỏ mọi cờ _missing → giá trị của việc "biết là thiếu"
      nan_goc         để NaN cho XGBoost/LightGBM tự chọn nhánh (bỏ với Logistic Regression)
      mice            IterativeImputer (MICE, 5 vòng, 20 đặc trưng gần nhất) + giữ cờ

    Mỗi cách đo trên dữ liệu gốc VÀ khi che ngẫu nhiên `mask_rate` mọi đơn vị thông tin ở fold đánh giá."""
    from sklearn.base import clone
    from sklearn.experimental import enable_iterative_imputer  # noqa: F401
    from sklearn.impute import IterativeImputer, SimpleImputer
    from sklearn.preprocessing import FunctionTransformer

    from ml.common.runner import make_preprocessor, split_feature_types

    y = np.asarray(y).astype(int)
    folds = np.asarray(folds)
    model = pipe.steps[-1][1]
    is_lr = type(model).__name__ == "LogisticRegression"
    rng = np.random.default_rng(seed)
    X_masked = mask(X, list(UNITS), mask_rate, rng)
    rows = []
    for st in strategies:
        if st == "nan_goc" and is_lr:
            continue
        cols = [c for c in X.columns if not (st == "median_khong_co" and c.endswith("_missing"))]
        num, cat = split_feature_types(X[cols], cols)
        p2 = clone(pipe)
        p2.steps[0] = ("prep", make_preprocessor(num, cat, scale=is_lr))
        imp = {"nan_goc": FunctionTransformer(),
               "mice": IterativeImputer(max_iter=5, n_nearest_features=20, random_state=seed, skip_complete=True)
               }.get(st, SimpleImputer(strategy="median"))
        p2.set_params(prep__num__impute=imp)
        oof, oof_m = np.zeros(len(y)), np.zeros(len(y))
        for k in np.unique(folds):
            tr, te = folds != k, folds == k
            m = clone(p2).fit(X.loc[tr, cols], y[tr])
            oof[te] = m.predict_proba(X.loc[te, cols])[:, 1]
            oof_m[te] = m.predict_proba(X_masked.loc[te, cols])[:, 1]
        d, dm = discrimination(y, oof), discrimination(y, oof_m)
        rows.append({"strategy": st, "n_features": len(cols), "pr_auc": d["pr_auc"], "roc_auc": d["roc_auc"],
                     "brier": d["brier"], "pr_auc_masked": dm["pr_auc"], "roc_auc_masked": dm["roc_auc"],
                     "oe_ratio_masked": calibration_stats(y, oof_m)["oe_ratio"], "mask_rate": mask_rate})
    return rows
