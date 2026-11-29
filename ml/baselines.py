"""Mốc so sánh cho mô hình học máy: mốc sàn (Dummy) và thang điểm lâm sàng tính lại từ Gold.

Vì sao cần: mô hình ML chỉ có giá trị khi hơn được (1) đoán theo tỷ lệ nền và (2) công cụ bác sĩ
đang dùng. Bảng điểm đã đối chiếu với bài gốc (Hà, 28/11/2026). Biến nào Gold không có thì ghi rõ;
thang điểm thiếu biến được trình bày là BẢN XẤP XỈ, không phải bản gốc đã kiểm định.

| Bài | Thang điểm | Nguồn | Biến thiếu / xấp xỉ trong Gold |
|---|---|---|---|
| P1 | GWTG-HF (tử vong trong viện) | Peterson et al., Circ Cardiovasc Qual Outcomes 2010, Hình 2 | Huyết áp, nhịp tim chỉ có ở ca ICU (~77–79% thiếu) → bản đầy đủ chỉ tính trên ca có sinh hiệu; bản rút gọn bỏ 2 biến này |
| P2 | HOSPITAL | Donzé et al., JAMA Intern Med 2013, Bảng 3 | Thiếu "ra viện từ khoa ung bướu" và "có thủ thuật" → 5/7 biến |
| P2 | LACE | van Walraven et al., CMAJ 2010, Bảng 3 | Charlson xấp xỉ bằng số cờ bệnh nền; lượt cấp cứu 6 tháng xấp xỉ bằng số lần nhập viện 365 ngày |

Giá trị thiếu ở bất kỳ biến nào → điểm NaN (ca đó không được chấm, không đoán thay); độ phủ được báo cáo
cạnh kết quả. Chủng tộc UNKNOWN cũng coi là thiếu.
"""
from __future__ import annotations

import numpy as np
import pandas as pd
from sklearn.metrics import average_precision_score, roc_auc_score

from trustworthy_ai.evaluation import discrimination

# Loại nhập viện: cấp cứu / khẩn cấp = 1 điểm (HOSPITAL "index admission type: urgent"); không rõ → NaN.
ADMISSION_POINTS = {"ELECTIVE": 0, "OBSERVATION": 0, "URGENT": 1, "EMERGENCY": 1}


def _bins(x: pd.Series, edges: list[float], points: list[int]) -> pd.Series:
    """Điểm theo khoảng [edges[i], edges[i+1]): giá trị đúng bằng cận dưới thuộc khoảng mới; NaN → NaN."""
    bands = pd.cut(x, bins=[*edges, np.inf], right=False, labels=False)
    return bands.map(dict(enumerate(points))).astype(float)


def gwtg_hf(df: pd.DataFrame, reduced: bool = False) -> pd.Series:
    """GWTG-HF: tuổi, huyết áp tâm thu, BUN, nhịp tim, natri, COPD, chủng tộc không phải da đen.
    reduced=True bỏ huyết áp và nhịp tim (để tính được cho ca không nằm ICU)."""
    age = _bins(df["age"], [-np.inf, *range(20, 111, 10)], [0, 3, 6, 8, 11, 14, 17, 19, 22, 25, 28])
    bun = _bins(df["bun_first"], [-np.inf, *range(10, 151, 10)],
                [0, 2, 4, 6, 8, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 28])
    na = _bins(df["sodium_first"], [-np.inf, 131, 134, 137, 139], [4, 3, 2, 1, 0])
    copd = df.get("hx_copd", pd.Series(np.nan, index=df.index)) * 2
    race = df.get("race_group", pd.Series(index=df.index, dtype=str))
    nonblack = race.map({"BLACK": 0, "WHITE": 3, "ASIAN": 3, "HISPANIC": 3, "OTHER": 3})
    score = age + bun + na + copd + nonblack
    if not reduced:
        # Gold P1 lưu huyết áp tâm thu thấp nhất và nhịp tim trung bình trong 24 giờ đầu; SBP < 50 ngoài bảng gốc
        sbp = _bins(df["sbp_min"], [-np.inf, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200],
                    [28, 26, 24, 23, 21, 19, 17, 15, 13, 11, 9, 8, 6, 4, 2, 0])
        hr = _bins(df["hr_mean"], [-np.inf, 80, 85, 90, 95, 100, 105], [0, 1, 3, 4, 5, 6, 8])
        score = score + sbp.where(df["sbp_min"] >= 50) + hr
    return score


def hospital_score(df: pd.DataFrame) -> pd.Series:
    """HOSPITAL rút gọn (5/7 biến): Hb < 12 g/dL lúc ra viện (1), Na < 135 lúc ra viện (1), nhập cấp cứu (1),
    số lần nhập viện 12 tháng trước 0–1 / 2–5 / > 5 (0 / 2 / 5), thời gian nằm viện ≥ 5 ngày (2).
    Xét nghiệm "lúc ra viện" = cột _last (48 giờ cuối trước xuất viện)."""
    hb = _bins(df["hemoglobin_last"], [-np.inf, 12], [1, 0])
    na = _bins(df["sodium_last"], [-np.inf, 135], [1, 0])
    urgent = df["admission_type_group"].map(ADMISSION_POINTS)
    prior = _bins(df["n_prior_adm_365d"], [-np.inf, 2, 6], [0, 2, 5])
    los = _bins(df["los_days"], [-np.inf, 5], [0, 2])
    return hb + na + urgent + prior + los


def lace_score(df: pd.DataFrame) -> pd.Series:
    """LACE: L = thời gian nằm viện, A = nhập cấp cứu (3), C = Charlson (xấp xỉ bằng số bệnh nền),
    E = lượt cấp cứu 6 tháng (xấp xỉ bằng số lần nhập viện 365 ngày, chặn ở 4)."""
    los = _bins(df["los_days"], [-np.inf, 1, 2, 3, 4, 7, 14], [0, 1, 2, 3, 4, 5, 7])
    acute = df["admission_type_group"].map(ADMISSION_POINTS) * 3
    dx = list(df.filter(regex=r"^dx_")) or list(df.filter(regex=r"^hx_"))  # ưu tiên chẩn đoán của chính đợt
    n_cm = df[dx].sum(axis=1, min_count=max(1, len(dx)))
    cm = _bins(n_cm, [-np.inf, 1, 2, 3, 4], [0, 1, 2, 3, 5])
    ed = df["n_prior_adm_365d"].clip(upper=4)
    return los + acute + cm + ed


def clinical_scores(df: pd.DataFrame, task: str) -> dict[str, pd.Series]:
    if task == "p1":
        return {"GWTG-HF (đầy đủ, chỉ ca có sinh hiệu)": gwtg_hf(df), "GWTG-HF (rút gọn, không sinh hiệu)": gwtg_hf(df, True)}
    if task == "p2":
        return {"HOSPITAL (5/7 biến)": hospital_score(df), "LACE (xấp xỉ)": lace_score(df)}
    return {}


def evaluate_baselines(df: pd.DataFrame, y: np.ndarray, task: str, p_model=None) -> list[dict]:
    """Đánh giá mốc trên CÙNG tập (dev, không đụng test). Thang điểm là điểm xếp hạng nên chỉ so
    ROC-AUC và PR-AUC (không có xác suất để so hiệu chuẩn). Nếu có `p_model` (dự đoán ngoài fold của
    mô hình được chọn) thì tính thêm chỉ số của mô hình trên ĐÚNG tập con mà thang điểm tính được,
    để so sánh công bằng."""
    y = np.asarray(y).astype(int)
    prev = float(y.mean())
    rows = [{"baseline": "Dummy (tỷ lệ nền)", "n": len(y), "coverage": 1.0, "positive_rate": prev,
             "roc_auc": 0.5, "pr_auc": prev, "pr_auc_lift": 1.0}]
    for name, s in clinical_scores(df, task).items():
        m = s.notna().to_numpy()
        if m.sum() < 50 or len(np.unique(y[m])) < 2:
            rows.append({"baseline": name, "n": int(m.sum()), "coverage": float(m.mean()), "note": "không đủ dữ liệu"})
            continue
        score, yy = s[m].to_numpy(float), y[m]
        prev_m = float(yy.mean())
        pr = float(average_precision_score(yy, score))
        row = {"baseline": name, "n": int(m.sum()), "coverage": float(m.mean()), "positive_rate": prev_m,
               "roc_auc": float(roc_auc_score(yy, score)), "pr_auc": pr, "pr_auc_lift": pr / prev_m}
        if p_model is not None:
            dm = discrimination(y[m], np.asarray(p_model, float)[m])
            row.update({"model_roc_auc_same_subset": dm["roc_auc"], "model_pr_auc_same_subset": dm["pr_auc"]})
        rows.append(row)
    return rows
