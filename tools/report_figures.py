"""Vẽ lại các hình của báo cáo IEEE từ results/trust/<task>/results.json.

    python tools/report_figures.py          # ghi report/figures/p1/*.png

Khác với hình trong results/ (dùng cho notebook và ứng dụng): không có tiêu đề trong ảnh (chú thích nằm ở \\caption),
nhãn tiếng Việt thay cho mã nội bộ, cỡ một cột IEEE (3,5 inch), chữ 8 pt.
"""
from __future__ import annotations

import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
import pandas as pd  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
W = 3.5
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 8, "axes.titlesize": 8, "axes.labelsize": 8,
                     "legend.fontsize": 7, "xtick.labelsize": 7, "ytick.labelsize": 7, "axes.spines.top": False,
                     "axes.spines.right": False, "savefig.dpi": 300, "legend.frameon": False})
BLUE, GREY, GREEN, ORANGE, RED = "#2b6cb0", "#8a94a6", "#38a169", "#dd6b20", "#c53030"

FAMILY = {"age": "Tuổi", "n_lab_tests_24h": "Số xét nghiệm 24 giờ đầu", "wbc": "Bạch cầu", "rdw": "RDW",
          "vitals": "Sinh hiệu (tóm tắt)", "albumin": "Albumin", "in_icu_24h": "Nằm ICU 24 giờ đầu",
          "sinh_hieu": "Sinh hiệu ICU", "platelet": "Tiểu cầu", "lactate": "Lactate", "tien_su_benh": "Tiền sử bệnh",
          "bicarbonate": "Bicarbonate", "troponin_t": "Troponin T", "chloride": "Chloride", "bun": "Ure máu (BUN)",
          "n_prior_adm_365d": "Số lần nhập viện 365 ngày", "days_since_last_discharge": "Số ngày từ lần xuất viện trước",
          "sodium": "Natri", "hematocrit": "Hematocrit", "n_prior_hf_adm": "Số lần nhập viện vì suy tim",
          "los_days": "Thời gian nằm viện", "admission_location_group": "Nơi nhập viện",
          "discharge_location_group": "Nơi xuất viện", "n_diagnoses": "Số chẩn đoán", "omr_bmi": "BMI ngoại trú"}
SCEN = {"mnar_xet_nghiem_xau": "Che giá trị xấu (MNAR)", "tat_ca_ngau_nhien": "Che ngẫu nhiên mọi nhóm (MCAR)",
        "top5_shap": "Che 5 nhóm SHAP lớn nhất", "xet_nghiem_co_ban": "Che xét nghiệm cơ bản",
        "xet_nghiem_dac_hieu": "Che xét nghiệm đặc hiệu", "sinh_hieu_icu": "Che sinh hiệu ICU",
        "omr_ngoai_tru": "Che đo lường ngoại trú"}
AXIS = {"gioi_tinh": "Giới", "nhom_tuoi": "Tuổi", "giai_doan": "Giai đoạn", "chung_toc": "Chủng tộc",
        "bao_hiem": "Bảo hiểm", "loai_nhap_vien": "Nhập viện", "phien_ban_icd": "ICD", "muc_thieu_du_lieu": "Thiếu dữ liệu",
        "icu_24h": "ICU 24 giờ", "suy_tim_chinh": "Suy tim", "co_ntprobnp": "NT-proBNP"}
GROUP = {"ASIAN": "Châu Á", "BLACK": "Da đen", "HISPANIC": "Mỹ Latinh", "WHITE": "Da trắng", "OTHER": "Khác",
         "UNKNOWN": "Không ghi nhận", "MIXED": "Đa chủng tộc", "ELECTIVE": "Theo kế hoạch", "EMERGENCY": "Cấp cứu",
         "OBSERVATION": "Theo dõi", "URGENT": "Khẩn", "ICD9": "ICD-9", "ICD10": "ICD-10", "Other": "Khác",
         "None": "Không có", "No charge": "Miễn phí", "Có NT-proBNP": "Có đo", "Không có": "Không đo",
         "Chẩn đoán chính": "Chẩn đoán chính", "Chẩn đoán phụ": "Chẩn đoán phụ"}
STRAT = {"static": ("Giữ nguyên", GREY), "recalibrate": ("Hiệu chỉnh lại intercept", BLUE),
         "retrain": ("Huấn luyện lại", GREEN)}


def vn(x: float, d: int = 2) -> str:
    return f"{x:.{d}f}".replace(".", ",")


def comma_axis(ax, which="both", d=2):
    """Dấu phẩy thập phân trên trục, như trong thân bài."""
    from matplotlib.ticker import FuncFormatter
    fmt = FuncFormatter(lambda v, _: (f"{v:.{d}f}".rstrip("0").rstrip(".") if d else f"{v:.0f}").replace(".", ","))
    if which in ("x", "both"):
        ax.xaxis.set_major_formatter(fmt)
    if which in ("y", "both"):
        ax.yaxis.set_major_formatter(fmt)


def period(p: str) -> str:
    return p.replace(" - ", "–").replace("-", "–")


def save(fig, out: Path) -> None:
    fig.tight_layout(pad=0.3)
    fig.savefig(out, dpi=300)
    plt.close(fig)


def task_figures(task: str) -> None:
    R = json.loads((ROOT / f"results/trust/{task}/results.json").read_text(encoding="utf-8").replace("NaN", "null"))
    out = ROOT / "report/figures" / task
    out.mkdir(parents=True, exist_ok=True)
    prev = R["dev"]["positives"] / R["dev"]["rows"]

    fig, ax = plt.subplots(figsize=(W, 2.9))
    mx = 0
    for key, lab, col, st in (("raw", "Chưa hiệu chỉnh (ngoài fold)", GREY, "o-"),
                              ("calibrated", "Đã hiệu chỉnh (ngoài fold)", BLUE, "o-")):
        b = pd.DataFrame(R["reliability_dev"][key])
        ax.plot(b["mean_pred"], b["obs_rate"], st, ms=3, lw=1.2, label=lab, color=col)
        mx = max(mx, b["mean_pred"].max(), b["obs_rate"].max())
    if R.get("test"):
        b = pd.DataFrame(R["test"]["reliability"]["calibrated"])
        ax.plot(b["mean_pred"], b["obs_rate"], "s--", ms=3, lw=1.2, label="Đã hiệu chỉnh (tập test)", color=ORANGE)
        mx = max(mx, b["mean_pred"].max(), b["obs_rate"].max())
    ax.plot([0, mx], [0, mx], "k:", lw=0.8, label="Hiệu chuẩn hoàn hảo")
    ax.set_xlabel("Xác suất dự đoán trung bình theo thập phân vị")
    ax.set_ylabel("Tỷ lệ kết cục quan sát")
    comma_axis(ax)
    ax.legend(loc="upper left")
    save(fig, out / "reliability.png")

    dca = pd.DataFrame((R.get("dca_test") or R["dca_dev"])["curve"])
    fig, ax = plt.subplots(figsize=(W, 2.3))
    ax.plot(dca["threshold"], dca["net_benefit_model"], color=BLUE, lw=1.4, label=f"Mô hình ({R['chosen_model']})")
    ax.plot(dca["threshold"], dca["net_benefit_treat_all"], color=GREY, ls="--", lw=1.2, label="Theo dõi tất cả")
    ax.axhline(0, color="k", lw=0.8, label="Không theo dõi ca nào")
    ax.set_ylim(bottom=min(-0.01, float(dca["net_benefit_model"].min())))
    ax.set_xlabel("Ngưỡng xác suất $p_t$")
    ax.set_ylabel("Lợi ích ròng")
    comma_axis(ax)
    ax.legend()
    save(fig, out / "decision_curve.png")

    if R.get("learning_curve"):
        lc = pd.DataFrame(R["learning_curve"])
        fig, ax = plt.subplots(figsize=(W, 2.1))
        ax.plot(100 * lc["fraction"], lc["pr_auc"], "o-", ms=3, lw=1.2, color=BLUE, label="Mô hình")
        ax.axhline(prev, color=RED, ls="--", lw=0.8, label="Tỷ lệ nền")
        ax.set_xlabel("Tỷ lệ bệnh nhân dùng để huấn luyện mỗi fold (%)")
        ax.set_ylabel("PR-AUC ngoài fold")
        comma_axis(ax, "y")
        ax.legend(loc="center right")
        save(fig, out / "learning_curve.png")

    if R["shap"].get("deletion_curve"):
        dc = pd.DataFrame(R["shap"]["deletion_curve"])
        fig, ax = plt.subplots(figsize=(W, 2.1))
        ax.plot(dc["k"], dc["mean_abs_logit_change_shap_order"], "o-", ms=3, lw=1.2, color=BLUE,
                label="Che theo thứ tự SHAP")
        ax.plot(dc["k"], dc["mean_abs_logit_change_random"], "s--", ms=3, lw=1.2, color=GREY, label="Che ngẫu nhiên")
        ax.set_xlabel("Số đặc trưng bị che $k$")
        ax.set_ylabel("|Δ logit| trung bình")
        comma_axis(ax, "y", 1)
        comma_axis(ax, "x", 0)
        ax.legend()
        save(fig, out / "deletion_curve.png")

    fam = pd.DataFrame(R["shap"]["families"]).head(12)[::-1]
    fig, ax = plt.subplots(figsize=(W, 2.6))
    ax.barh([FAMILY.get(x, x) for x in fam["family"]], fam["mean_abs_shap"], color=BLUE, height=0.65)
    ax.set_xlabel("Tổng mean |SHAP| theo nhóm (log-odds)")
    comma_axis(ax, "x")
    save(fig, out / "shap_families.png")

    rob = pd.DataFrame(R.get("robustness_test") or R["robustness_dev"])
    keep = ["mnar_xet_nghiem_xau", "top5_shap", "tat_ca_ngau_nhien", "xet_nghiem_co_ban", "sinh_hieu_icu"]
    styles = dict(zip(keep, [(RED, "o-"), (ORANGE, "s-"), (BLUE, "^-"), (GREEN, "d--"), (GREY, "v--")]))
    fig, ax = plt.subplots(figsize=(W, 2.5))
    for sc in keep:
        g = rob[rob["scenario"] == sc].sort_values("rate")
        if len(g):
            col, st = styles[sc]
            ax.plot(100 * g["rate"], g["pr_auc"], st, ms=3, lw=1.1, color=col, label=SCEN[sc])
    ax.set_xlabel("Tỷ lệ ca bị che thông tin (%)")
    ax.set_ylabel("PR-AUC trên tập test")
    comma_axis(ax, "y")
    ax.legend(loc="lower left")
    save(fig, out / "robustness.png")

    sg = pd.DataFrame(R.get("subgroup_test") or R["subgroup_dev"])
    sg = sg[sg["attribute"].isin(AXIS) & sg["roc_auc"].notna()]
    if len(sg):
        fig, ax = plt.subplots(figsize=(W, 0.125 * len(sg) + 0.6))
        labels = [f"{AXIS[r.attribute]}: {GROUP.get(r.group, period(str(r.group)))}" for r in sg.itertuples()]
        yk = np.arange(len(sg))[::-1]
        lo = np.array([c[0] if isinstance(c, list) else np.nan for c in sg["roc_auc_ci"]])
        hi = np.array([c[1] if isinstance(c, list) else np.nan for c in sg["roc_auc_ci"]])
        ax.errorbar(sg["roc_auc"], yk, xerr=[sg["roc_auc"] - lo, hi - sg["roc_auc"]], fmt="o", ms=2.5,
                    color=BLUE, ecolor=GREY, elinewidth=0.8, capsize=1.5)
        overall = (R.get("test", {}).get("models", {}).get(R["chosen_model"], {}).get("metrics", {}).get("roc_auc")
                   or R["dev_metrics"]["roc_auc"])
        ax.axvline(overall, color=RED, ls="--", lw=0.8)
        ax.set_yticks(yk)
        ax.set_yticklabels(labels, fontsize=6.5)
        ax.set_ylim(-0.7, len(sg) - 0.3)
        ax.set_xlabel("ROC-AUC trên tập test (CI 95%)")
        comma_axis(ax, "x")
        save(fig, out / "subgroup_roc.png")

    dr = pd.DataFrame(R["drift"]["periods"])
    tv = pd.DataFrame(R["temporal_validation"]["rows"])
    fig, axes = plt.subplots(1, 2, figsize=(W, 2.0))
    x = [period(p).replace("–20", "–") for p in dr["period"]]
    axes[0].plot(x, 100 * dr["positive_rate"], "o-", ms=3, lw=1.1, color=RED, label="Quan sát")
    axes[0].plot(x, 100 * dr["mean_predicted_cal"], "s--", ms=3, lw=1.1, color=BLUE, label="Dự đoán")
    axes[0].set_ylabel("Tỷ lệ kết cục (%)")
    axes[0].legend()
    if len(tv):
        xt = [period(p).replace("–20", "–") for p in tv["period"]]
        axes[1].plot(xt, tv["oe_ratio"], "o-", ms=3, lw=1.1, color=GREY, label="Trước hiệu chỉnh")
        if "oe_ratio_heldout_after_recal" in tv:
            axes[1].plot(xt, tv["oe_ratio_heldout_after_recal"], "s--", ms=3, lw=1.1, color=BLUE, label="Sau hiệu chỉnh")
        axes[1].axhline(1, color="k", ls=":", lw=0.8)
        axes[1].set_ylabel("O/E")
        axes[1].legend()
    for a in axes:
        a.tick_params(axis="x", rotation=45, labelsize=6)
        comma_axis(a, "y")
    save(fig, out / "drift.png")

    psi = pd.DataFrame({period(r["period"]).replace("–20", "–"): r["psi_all"] for r in R["drift"]["periods"]})
    if len(psi):
        h = psi.loc[psi.max(axis=1).sort_values(ascending=False).index[:12]]
        fig, ax = plt.subplots(figsize=(W, 2.9))
        im = ax.imshow(h.to_numpy(), cmap="Oranges", aspect="auto", vmin=0, vmax=1.5)
        ax.set_xticks(range(h.shape[1]), h.columns, fontsize=6.5, rotation=30)
        ax.set_yticks(range(h.shape[0]), h.index, fontsize=6, family="DejaVu Sans Mono")
        for (i, j), v in np.ndenumerate(h.to_numpy()):
            ax.text(j, i, vn(v), ha="center", va="center", fontsize=5.5, color="white" if v > 0.9 else "black")
        cb = fig.colorbar(im, ax=ax, fraction=0.05, pad=0.02)
        cb.set_label("PSI so với 2008–10 (cắt ở 1,5)", fontsize=7)
        cb.ax.tick_params(labelsize=6)
        ax.spines[:].set_visible(False)
        save(fig, out / "drift_psi.png")

    if R.get("maintenance", {}).get("available"):
        mt = pd.DataFrame(R["maintenance"]["rows"])
        fig, axes = plt.subplots(1, 2, figsize=(W, 2.0))
        for name, (lab, col) in STRAT.items():
            g = mt[mt["strategy"] == name]
            xs = [period(p).replace("–20", "–") for p in g["period"]]
            axes[0].plot(xs, g["oe_ratio"], "o-", ms=3, lw=1.1, color=col, label=lab)
            axes[1].plot(xs, g["pr_auc"], "o-", ms=3, lw=1.1, color=col, label=lab)
        axes[0].axhline(1, color="k", ls=":", lw=0.8)
        axes[0].set_ylabel("O/E")
        axes[1].set_ylabel("PR-AUC")
        for a in axes:
            a.tick_params(axis="x", rotation=45, labelsize=6)
            comma_axis(a, "y")
        handles, labels = axes[0].get_legend_handles_labels()
        fig.legend(handles, labels, loc="upper center", ncol=3, fontsize=6.5, bbox_to_anchor=(0.5, 1.02))
        fig.tight_layout(pad=0.3, rect=(0, 0, 1, 0.9))
        fig.savefig(out / "maintenance.png", dpi=300)
        plt.close(fig)

    rc = pd.DataFrame(R.get("risk_coverage_test") or R["risk_coverage_dev"])
    fig, ax = plt.subplots(figsize=(W, 2.1))
    ax.plot(100 * (1 - rc["coverage"]), rc["brier"], "o-", ms=3, lw=1.2, color=BLUE)
    ax.set_xlabel("Tỷ lệ ca bất định nhất chuyển cho người xem (%)")
    ax.set_ylabel("Brier phần máy tự xử lý")
    comma_axis(ax, "y", 3)
    save(fig, out / "risk_coverage.png")


def scaling_figure() -> None:
    """Strong và weak scaling của job đặc trưng P1 (trung vị các lần chạy, results/benchmark/scaling.csv)."""
    s = pd.read_csv(ROOT / "results/benchmark/scaling.csv")
    s = s[s["ok"]]
    st = s[s["mode"] == "strong"].groupby("cores")["seconds"].median()
    wk = s[s["mode"] == "weak"].groupby("cores")["seconds"].median()
    sp = st.iloc[0] / st
    fig, axes = plt.subplots(1, 2, figsize=(W, 1.9))
    axes[0].plot(st.index, st.values, "o-", ms=3, lw=1.1, color=BLUE, label="Strong (100% dữ liệu)")
    axes[0].plot(wk.index, wk.values, "s--", ms=3, lw=1.1, color=ORANGE, label="Weak (dữ liệu ∝ số lõi)")
    axes[0].set_ylabel("Thời gian (s)")
    axes[0].legend(fontsize=6)
    axes[1].plot(sp.index, sp.values, "o-", ms=3, lw=1.1, color=BLUE, label="Đo được")
    axes[1].plot([1, 8], [1, 8], "k:", lw=0.8, label="Lý tưởng")
    n = np.linspace(1, 8, 50)
    axes[1].plot(n, 1 / (0.18 + 0.82 / n), color=GREY, lw=0.9, ls="--", label="Amdahl, s = 0,18")
    axes[1].set_ylabel("Speedup")
    axes[1].legend(fontsize=6)
    for a in axes:
        a.set_xlabel("Số lõi")
        a.set_xticks([1, 2, 4, 8])
    save(fig, ROOT / "report/figures/benchmark/scaling.png")


def cv_figure() -> None:
    """PR-AUC từng fold của ba họ mô hình, ba bài toán (kiểm định chéo 5 fold theo bệnh nhân trên tập phát triển)."""
    names = {"LogisticRegression": "Logistic", "XGBoost": "XGBoost", "LightGBM": "LightGBM"}
    cols = {"LogisticRegression": GREY, "XGBoost": BLUE, "LightGBM": ORANGE}
    fig, axes = plt.subplots(1, 3, figsize=(W, 2.0))
    for ax, t in zip(axes, ("p1", "p2", "p3")):
        R = json.loads((ROOT / "results/trust" / t / "results.json").read_text(encoding="utf-8"))
        for i, (m, lab) in enumerate(names.items()):
            cv = R["cv"].get(m)
            if not cv:
                continue
            ys = [f["pr_auc"] for f in cv["per_fold"]]
            ax.scatter(np.full(len(ys), i) + np.linspace(-0.12, 0.12, len(ys)), ys, s=7, color=cols[m], alpha=0.8)
            ax.hlines(cv["pr_auc_mean"], i - 0.25, i + 0.25, color="k", lw=1.0)
        ax.set_xticks(range(3), list(names.values()), rotation=40, fontsize=6.5)
        ax.set_xlim(-0.6, 2.6)
        ax.set_title(t.upper())
        ax.yaxis.set_major_locator(matplotlib.ticker.MaxNLocator(4))
        comma_axis(ax, "y", 3)
    axes[0].set_ylabel("PR-AUC từng fold")
    save(fig, ROOT / "report/figures/cv_folds.png")

if __name__ == "__main__":
    scaling_figure()
    cv_figure()
    for t in ("p2", "p3", "p1"):
        task_figures(t)
    print("Đã vẽ lại hình P1 vào report/figures/p1/")
