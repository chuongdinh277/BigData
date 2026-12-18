"""Giám sát sau triển khai trên CHÍNH các dự đoán ứng dụng đã phục vụ (bảng `predictions`).

Hai loại drift, đo theo cửa sổ (mỗi lô N dự đoán liên tiếp, hoặc theo ngày):

- Drift DỮ LIỆU (không cần nhãn, đo ngay): PSI từng đặc trưng và PSI điểm dự đoán so với phân phối tham chiếu
  lưu trong gói mô hình (`drift_reference.json`, lấy từ tập dev lúc huấn luyện). Ngưỡng PSI quy ước 0.10/0.25
  không tính đến cỡ mẫu: cửa sổ nhỏ (và tập tham chiếu hữu hạn) cho PSI cao chỉ vì nhiễu lấy mẫu. Vì vậy mỗi
  đặc trưng còn có ngưỡng NULL riêng = phân vị 99% của PSI giữa hai mẫu rút từ CÙNG phân phối tham chiếu, cỡ
  bằng tập tham chiếu và bằng cửa sổ (không drift). Một đặc trưng chỉ tính là lệch khi vượt CẢ HAI ngưỡng.
- Drift MÔ HÌNH (cần nhãn thật, đến muộn: P1 khi ra viện, P2 sau 30 ngày, P3 sau 90 ngày): khi người vận hành
  ghi kết cục (`prediction_outcomes`), so hiệu năng và hiệu chuẩn của cửa sổ với mức nền dev OOF trong
  `metrics.json` của gói: O/E kèm kiểm định z, Brier, ECE, ROC-AUC, PR-AUC.

Chỉ dùng số liệu tổng hợp; bảng `predictions` chỉ chứa ca demo/giả lập (xem db.py).
"""
from __future__ import annotations

import math
from datetime import datetime

import numpy as np
import pandas as pd

from trustworthy_ai.drift import PSI_MAJOR, PSI_MODERATE
from trustworthy_ai.evaluation import calibration_stats, discrimination

MIN_WINDOW = 30          # dưới mức này không kết luận drift dữ liệu
MIN_LABELED = 30         # dưới mức này không kết luận drift mô hình
MIN_POSITIVE = 10        # cần ít nhất 10 ca dương mới so sánh ROC-AUC/PR-AUC
SHARE_ALERT = 0.05       # > 5% đặc trưng lệch thì báo
NULL_Q, NULL_SIM = 0.99, 300
_E = 1e-4
_RANK = {"ỔN ĐỊNH": 0, "CHƯA ĐỦ MẪU": 0, "CHƯA ĐỦ NHÃN": 0, "THEO DÕI": 1, "CẢNH BÁO": 2}


def worst(*statuses: str) -> str:
    return max(statuses, key=lambda s: _RANK.get(s, 0)) if statuses else "ỔN ĐỊNH"


# ------------------------------------------------------------------ ngưỡng PSI null theo cỡ mẫu
def _props(counts: np.ndarray) -> np.ndarray:
    b = np.clip(counts / np.maximum(counts.sum(axis=1, keepdims=True), 1), _E, None)
    return b / b.sum(axis=1, keepdims=True)


def psi_null_threshold(props, n: int, n_ref: int | None = None, q: float = NULL_Q, n_sim: int = NULL_SIM,
                       seed: int = 0) -> float:
    """Phân vị q của PSI khi KHÔNG có drift: rút n ca cho cửa sổ hiện tại và (nếu biết) n_ref ca cho tham chiếu
    từ cùng phân phối `props`. Tham chiếu cũng chỉ là một mẫu hữu hạn (tập dev), nên bỏ qua nhiễu của nó
    sẽ báo động giả; vì vậy dùng ngưỡng hai mẫu khi suy ra được n_ref."""
    p = np.asarray(props, float)
    if n <= 0 or len(p) < 2 or p.sum() <= 0:
        return float("nan")
    p = p / p.sum()
    rng = np.random.default_rng(seed)
    cur = _props(rng.multinomial(n, p, size=n_sim).astype(float))
    if n_ref:
        ref = _props(rng.multinomial(n_ref, p, size=n_sim).astype(float))
    else:
        ref = np.clip(p, _E, None)[None, :]
        ref = ref / ref.sum(axis=1, keepdims=True)
    return float(np.quantile(np.sum((cur - ref) * np.log(cur / ref), axis=1), q))


def infer_reference_n(spec: dict, max_n: int = 500_000) -> int | None:
    """Cỡ mẫu tham chiếu suy từ chính các tỷ lệ đã lưu (mỗi tỷ lệ = đếm / n_ref, nên n_ref là mẫu số chung
    nhỏ nhất). drift_reference.json không lưu n_ref; trả None nếu không suy ra được."""
    vals = []
    for f in spec.get("features", {}).values():
        vals.append(f.get("missing_rate", 0.0))
        vals += list(f["props"]) if f["type"] == "num" else list(f["props"].values())
    r = np.array([v for v in vals if 1e-9 < v < 1 - 1e-9], float)
    if len(r) == 0:
        return None
    r = np.unique(np.round(r, 12))[:300]
    for lo in range(1, max_n + 1, 5000):
        ns = np.arange(lo, min(lo + 5000, max_n + 1), dtype=float)
        x = np.outer(ns, r)
        ok = np.all(np.abs(x - np.round(x)) < 1e-6, axis=1)
        if ok.any():
            return int(ns[np.argmax(ok)])
    return None


def _ref_props(spec: dict) -> list[float]:
    return spec["props"] if spec["type"] == "num" else list(spec["props"].values())


# ------------------------------------------------------------------ chia cửa sổ
def make_windows(created: list[datetime], mode: str, size: int) -> list[tuple[str, list[int]]]:
    """Trả [(nhãn cửa sổ, chỉ số dòng)], dòng đã sắp theo thời gian tăng dần."""
    idx = list(range(len(created)))
    if mode == "day":
        out: dict[str, list[int]] = {}
        for i in idx:
            out.setdefault(created[i].date().isoformat(), []).append(i)
        return list(out.items())
    return [(f"Lô {k + 1}", idx[s:s + size]) for k, s in enumerate(range(0, len(idx), size))]


# ------------------------------------------------------------------ drift dữ liệu
def data_drift(bundle, X: pd.DataFrame, scores: np.ndarray, top_k: int = 8, n_ref: int | None = None) -> dict:
    n = len(X)
    if n < MIN_WINDOW:
        return {"status": "CHƯA ĐỦ MẪU", "n": n, "reasons": [], "top_features": []}
    rep = bundle.drift_ref.compare(X, scores)
    t: pd.DataFrame = rep["features"]
    specs = bundle.drift_ref.spec["features"]
    t["null_threshold"] = [psi_null_threshold(_ref_props(specs[f]), n, n_ref, seed=k)
                           for k, f in enumerate(t["feature"])]
    thr = np.fmax(t["null_threshold"].fillna(PSI_MODERATE), PSI_MODERATE)
    t["drifted"] = (t["psi"] > thr) | (t["missing_rate_delta"].abs() > 0.10)
    t["major"] = t["psi"] > np.fmax(thr, PSI_MAJOR)
    n_feat = max(len(t), 1)
    share_drift, share_major = float(t["drifted"].sum() / n_feat), float(t["major"].sum() / n_feat)

    sp = bundle.drift_ref.spec.get("score")
    score_psi = rep.get("score_psi", float("nan"))
    score_thr = psi_null_threshold(sp["props"], n, n_ref, seed=999) if sp else float("nan")
    s_thr = max(score_thr, PSI_MODERATE) if score_thr == score_thr else PSI_MODERATE
    reasons = []
    if share_major > SHARE_ALERT:
        reasons.append(f"{share_major:.0%} đặc trưng thay đổi lớn")
    elif share_drift > SHARE_ALERT:
        reasons.append(f"{share_drift:.0%} đặc trưng lệch khỏi tham chiếu")
    if score_psi == score_psi and score_psi > s_thr:
        reasons.append(f"Phân phối điểm dự đoán lệch (PSI {score_psi:.3f})")
    if share_major > SHARE_ALERT or (score_psi == score_psi and score_psi > max(s_thr, PSI_MAJOR)):
        status = "CẢNH BÁO"
    elif reasons:
        status = "THEO DÕI"
    else:
        status = "ỔN ĐỊNH"
    top = t[t["drifted"]].head(top_k) if t["drifted"].any() else t.head(min(3, len(t)))
    return {"status": status, "reasons": reasons, "n": n, "n_features": len(t),
            "n_drifted": int(t["drifted"].sum()), "n_major": int(t["major"].sum()),
            "share_drifted": share_drift, "share_major": share_major,
            "score_psi": score_psi, "score_null_threshold": score_thr,
            "median_null_threshold": float(t["null_threshold"].median()) if len(t) else float("nan"),
            "top_features": [{"feature": r.feature, "psi": r.psi, "null_threshold": r.null_threshold,
                              "drifted": bool(r.drifted), "missing_rate_ref": r.missing_rate_ref,
                              "missing_rate_cur": r.missing_rate_cur} for r in top.itertuples()]}


# ------------------------------------------------------------------ drift mô hình (cần nhãn)
def model_drift(y, p, baseline: dict | None) -> dict:
    y = np.asarray(y, int)
    p = np.asarray(p, float)
    n, n_pos = len(y), int(y.sum()) if len(y) else 0
    if n < MIN_LABELED:
        return {"status": "CHƯA ĐỦ NHÃN", "n_labeled": n, "n_positive": n_pos, "reasons": []}
    obs, exp = float(y.mean()), float(p.mean())
    var = float(np.sum(p * (1 - p)))
    z = (float(y.sum()) - float(p.sum())) / math.sqrt(var) if var > 0 else float("nan")
    disc = discrimination(y, p)
    cal = calibration_stats(y, p)
    out = {"n_labeled": n, "n_positive": n_pos, "observed_rate": obs, "mean_predicted": exp,
           "oe_ratio": obs / exp if exp > 0 else float("nan"), "oe_z": z,
           "brier": disc["brier"], "ece": cal["ece"], "roc_auc": disc["roc_auc"], "pr_auc": disc["pr_auc"]}
    base = baseline or {}
    warn, alert = [], []
    if z == z and abs(z) > 2:
        msg = (f"Tỷ lệ biến cố thật {obs:.1%} {'cao' if z > 0 else 'thấp'} hơn dự đoán {exp:.1%} "
               f"(O/E {out['oe_ratio']:.2f}, z = {z:+.1f})")
        (alert if abs(z) > 3 else warn).append(msg)
    checked = MIN_POSITIVE <= n_pos < n
    if checked:
        b_auc, b_pr = base.get("roc_auc"), base.get("pr_auc")
        if b_auc and out["roc_auc"] == out["roc_auc"]:
            drop = b_auc - out["roc_auc"]
            if drop > 0.05:
                (alert if drop > 0.10 else warn).append(f"ROC-AUC giảm {drop:.3f} so với dev ({b_auc:.3f})")
        if b_pr and out["pr_auc"] == out["pr_auc"]:
            ratio = out["pr_auc"] / b_pr
            if ratio < 0.75:
                (alert if ratio < 0.5 else warn).append(f"PR-AUC còn {ratio:.0%} mức dev ({b_pr:.3f})")
    out["reasons"] = alert + warn
    out["status"] = "CẢNH BÁO" if alert else ("THEO DÕI" if warn else "ỔN ĐỊNH")
    out["discrimination_checked"] = checked
    return out


# ------------------------------------------------------------------ tổng hợp
def monitoring_report(bundle, rows: list, labels: dict[int, int], baseline: dict | None,
                      mode: str = "batch", size: int = 200) -> dict:
    """rows: các Prediction (đã sắp theo thời gian); labels: prediction_id → nhãn thật 0/1."""
    if not rows:
        return {"n_predictions": 0, "n_labeled": 0, "windows": [], "overall": None, "status": "CHƯA ĐỦ MẪU",
                "alerts": []}
    X_all = bundle.to_frame([r.features_json for r in rows])
    p_all = np.array([r.calibrated_probability for r in rows], float)
    created = [r.created_at for r in rows]
    n_ref = infer_reference_n(bundle.drift_ref.spec)
    windows = []
    for name, idx in make_windows(created, mode, size):
        lab = [i for i in idx if rows[i].id in labels]
        dd = data_drift(bundle, X_all.iloc[idx].reset_index(drop=True), p_all[idx], n_ref=n_ref)
        md = model_drift([labels[rows[i].id] for i in lab], p_all[lab], baseline)
        windows.append({"window": name, "start": created[idx[0]], "end": created[idx[-1]], "n": len(idx),
                        "mean_predicted": float(p_all[idx].mean()), "n_labeled": len(lab),
                        "label_coverage": len(lab) / len(idx), "data": dd, "model": md,
                        "status": worst(dd["status"], md["status"])})
    lab_all = [i for i in range(len(rows)) if rows[i].id in labels]
    overall = {"data": data_drift(bundle, X_all, p_all, n_ref=n_ref),
               "model": model_drift([labels[rows[i].id] for i in lab_all], p_all[lab_all], baseline)}
    # Trạng thái hiện tại: drift dữ liệu theo cửa sổ MỚI NHẤT đủ mẫu; drift mô hình theo cửa sổ mới nhất đủ nhãn
    ld = next((w for w in reversed(windows) if w["data"]["status"] != "CHƯA ĐỦ MẪU"), None)
    lm = next((w for w in reversed(windows) if w["model"]["status"] != "CHƯA ĐỦ NHÃN"), None)
    last_data = ld["data"] if ld else overall["data"]
    last_model = lm["model"] if lm else overall["model"]
    tag = lambda w: w["window"] if w else "toàn bộ"  # noqa: E731
    alerts = ([f"Dữ liệu ({tag(ld)}): {r}" for r in last_data.get("reasons", [])]
              + [f"Mô hình ({tag(lm)}): {r}" for r in last_model.get("reasons", [])])
    return {"n_predictions": len(rows), "n_labeled": len(lab_all), "mode": mode, "size": size, "reference_n": n_ref,
            "windows": windows, "overall": overall,
            "current": {"data_status": last_data["status"], "data_window": tag(ld),
                        "model_status": last_model["status"], "model_window": tag(lm)},
            "status": worst(last_data["status"], last_model["status"]), "alerts": alerts,
            "rules": {"min_window": MIN_WINDOW, "min_labeled": MIN_LABELED, "min_positive": MIN_POSITIVE,
                      "share_alert": SHARE_ALERT, "psi_moderate": PSI_MODERATE, "psi_major": PSI_MAJOR,
                      "null_quantile": NULL_Q, "oe_z_watch": 2, "oe_z_alert": 3,
                      "auc_drop_watch": 0.05, "auc_drop_alert": 0.10, "pr_auc_ratio_watch": 0.75,
                      "pr_auc_ratio_alert": 0.5}}


# ------------------------------------------------------------------ khuyến nghị bảo trì
def recommend(rep: dict, baseline: dict | None, maintenance: dict | None = None) -> dict:
    """Từ trạng thái giám sát → việc người vận hành nên làm, dựa trên bằng chứng V2 (3 chiến lược bảo trì đã so
    trên các giai đoạn anchor_year_group: giữ nguyên / hiệu chỉnh lại intercept / huấn luyện lại).

    Nguyên tắc rút ra từ V2: drift DỮ LIỆU mạnh (AUC miền 0,99) chưa chắc làm hỏng mô hình (ROC P1/P3 giữ nguyên),
    nên không huấn luyện lại chỉ vì PSI; cần kết cục thật để biết lệch ở hiệu chuẩn (sửa rẻ: hiệu chỉnh lại) hay
    ở khả năng phân biệt (phải huấn luyện lại)."""
    cur = rep.get("current") or {}
    ds, ms = cur.get("data_status"), cur.get("model_status")
    win = next((w for w in reversed(rep.get("windows") or []) if w["model"].get("status") not in (None, "CHƯA ĐỦ NHÃN")), None)
    md = win["model"] if win else (rep.get("overall") or {}).get("model") or {}
    b_auc = (baseline or {}).get("roc_auc")
    auc = md.get("roc_auc")
    auc_drop = (b_auc - auc) if (b_auc and auc is not None and auc == auc) else None
    evidence = None
    rows = (maintenance or {}).get("rows") or []
    if rows:
        last = max(r["period"] for r in rows)
        by = {r["strategy"]: r for r in rows if r["period"] == last}
        evidence = {"period": last, **{k: {"roc_auc": v.get("roc_auc"), "oe_ratio": v.get("oe_ratio")} for k, v in by.items()}}
    if ms == "CẢNH BÁO" and auc_drop is not None and auc_drop >= 0.05:
        level, action = "HIGH", "retrain"
        text = (f"Khả năng phân biệt giảm (ROC-AUC {auc:.3f}, mức nền {b_auc:.3f}). Hiệu chỉnh lại không sửa được thứ hạng: "
                "cần HUẤN LUYỆN LẠI trên dữ liệu gần đây (chạy lại lượt C → D, mở test mới) rồi đổi MODEL_VERSION.")
    elif ms in ("CẢNH BÁO", "THEO DÕI"):
        level = "HIGH" if ms == "CẢNH BÁO" else "MEDIUM"
        action = "recalibrate"
        text = ("Hiệu chuẩn lệch nhưng khả năng phân biệt còn giữ: HIỆU CHỈNH LẠI intercept trên các ca đã có kết cục "
                "(chiến lược rẻ nhất; ở V2 nó đưa O/E về gần 1 mà không đổi ROC-AUC). Theo dõi tiếp sau khi đổi.")
    elif ds == "CẢNH BÁO":
        level, action = "MEDIUM", "collect_outcomes"
        text = ("Đầu vào đã khác dữ liệu huấn luyện nhưng chưa đủ kết cục để biết mô hình có tệ đi không. Ưu tiên ghi kết cục "
                "thật cho các ca gần đây. Chưa huấn luyện lại chỉ vì drift dữ liệu: ở V2 drift rất mạnh mà ROC P1/P3 vẫn giữ.")
    elif ds == "THEO DÕI" or ms == "CHƯA ĐỦ NHÃN":
        level, action = "LOW", "monitor"
        text = "Chưa có dấu hiệu cần can thiệp. Tiếp tục ghi kết cục thật để giám sát được hiệu năng."
    else:
        level, action = "LOW", "none"
        text = "Ổn định: không cần làm gì."
    return {"level": level, "action": action, "text": text, "auc_drop": auc_drop, "evidence_v2": evidence}
