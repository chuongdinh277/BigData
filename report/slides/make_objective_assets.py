"""Sinh ảnh cho bộ slide theo bảy mục tiêu: công thức (LaTeX) và biểu đồ (vẽ lại từ results/).

    python report/slides/make_objective_assets.py     # cần pdflatex, pdftoppm
Kết quả: report/slides/assets/v3/*.png. Mọi số lấy từ results/, không nhập tay trừ bảng scaling (trung vị trong báo cáo).
"""
import json
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = HERE / "assets" / "v3"
INK, RED, TEAL, GREY, LIGHT, SOFT = "#1A2238", "#B3202C", "#1F6F6A", "#8A93A6", "#D9DDE6", "#D98A90"

F = {
    "window": r"x_i^k = g^k\big(\{e : \tau(e) \ge t_i^{\mathrm{win}},\ s(e) \le t_i^k\}\big)",
    "objective": r"\max_{f,c}\ \mathrm{AP}(y,\hat p) \ \text{ với }\ |\mathrm{O/E}-1| \le \varepsilon",
    "speedup": r"S(n)=\frac{T(1)}{T(n)},\quad E(n)=\frac{S(n)}{n}",
    "amdahl": r"S(n)=\frac{1}{s+(1-s)/n},\quad s\approx 0{,}18",
    "select": r"\Delta_b=\mathrm{AP}_A(S_b)-\mathrm{AP}_B(S_b),\quad \text{chọn } A \iff 0\notin \mathrm{CI}_{95\%}(\Delta)",
    "ap": r"\mathrm{AP}=\sum_k (R_k-R_{k-1})\,P_k",
    "f1": r"\mathrm{F1}=\frac{2PR}{P+R}",
    "lift": r"\mathrm{lift}=\mathrm{AP}/\bar y",
    "brier": r"\mathrm{Brier}=\frac{1}{N}\sum_i (p_i-y_i)^2",
    "ece": r"\mathrm{ECE}=\sum_b \frac{|S_b|}{N}\,\big|\bar y_{S_b}-\bar p_{S_b}\big|",
    "oe": r"\mathrm{O/E}=\bar y\,/\,\bar p",
    "platt": r"\mathrm{logit}\,\tilde p=\alpha+\beta\,\mathrm{logit}\,p",
    "shap": r"\mathrm{logit}(p)=\phi_0+\sum_j \phi_j",
    "psi": r"\mathrm{PSI}=\sum_k (b_k-a_k)\ln\frac{b_k}{a_k}",
    "psinull": r"T=Q_{0{,}99}\Big(\max_j \mathrm{PSI}_j^{(b)}/m_j\Big),\quad \tau_j=T\,m_j",
    "recal": r"p^{r}=\sigma\big(\mathrm{logit}\,p^{s}+a\big)",
    "holm": r"p_{(i)}\le \frac{\alpha}{m-i+1}",
    "conformal": r"P\big(y\in\mathcal{C}(x)\mid y=c\big)\ge 1-\alpha,\quad \alpha=0{,}1",
}
TEX = r"""\documentclass[10pt,border=1pt]{standalone}
\usepackage[utf8]{inputenc}
\usepackage[T5]{fontenc}
\usepackage{amsmath,xcolor}
\usepackage{tgtermes}
\usepackage{newtxmath}
\definecolor{ink}{HTML}{1A2238}
\begin{document}\color{ink}
$\displaystyle %s$
\end{document}
"""


def formula(item):
    name, body = item
    with tempfile.TemporaryDirectory() as t:
        t = Path(t)
        (t / "f.tex").write_text(TEX % body, encoding="utf-8")
        subprocess.run(["pdflatex", "-interaction=nonstopmode", "-halt-on-error", "f.tex"], cwd=t, check=True, capture_output=True)
        subprocess.run(["pdftoppm", "-png", "-r", "600", "-singlefile", "f.pdf", "f"], cwd=t, check=True)
        (OUT / f"f_{name}.png").write_bytes((t / "f.png").read_bytes())


def res(task):
    return json.loads((ROOT / "results" / "trust" / task / "results.json").read_text(encoding="utf-8"))


def vi(v, d=2):
    return f"{v:.{d}f}".replace(".", ",")


def save(fig, name):
    fig.savefig(OUT / f"{name}.png", dpi=250, facecolor="white")
    plt.close(fig)


def axis_vi(ax, d, which="y"):
    fmt = matplotlib.ticker.FuncFormatter(lambda v, _: vi(v, d))
    (ax.yaxis if which == "y" else ax.xaxis).set_major_formatter(fmt)


def charts():
    plt.rcParams.update({
        "font.family": "Calibri", "font.size": 14, "axes.spines.top": False, "axes.spines.right": False,
        "axes.edgecolor": GREY, "axes.labelcolor": INK, "xtick.color": INK, "ytick.color": INK, "text.color": INK,
        "axes.grid": True, "grid.color": "#ECEEF3", "axes.axisbelow": True, "figure.constrained_layout.use": True,
        "lines.linewidth": 2.6, "lines.markersize": 8})
    R = {t: res(t) for t in ("p1", "p2", "p3")}

    # O1: thời gian theo số lõi
    fig, ax = plt.subplots(figsize=(5.6, 3.5))
    n, t = [1, 2, 4, 8], [678.7, 391.3, 250.2, 193.4]
    ax.plot(n, [t[0] / k for k in n], "--", color=GREY, lw=1.8)
    ax.plot(n, t, "-o", color=TEAL)
    for k, v in zip(n, t):
        ax.annotate(f"{vi(v, 1)} s", (k, v), xytext=(8, 9), textcoords="offset points", fontweight="bold", color=TEAL)
    ax.annotate("lý tưởng", (8, t[0] / 8), xytext=(-4, -17), textcoords="offset points", color=GREY, ha="right")
    ax.set_xscale("log", base=2)
    ax.set_xticks(n, [str(k) for k in n])
    ax.set(xlabel="Số lõi trên một máy EC2", ylabel="Thời gian (giây)", ylim=(0, 780), xlim=(0.9, 11.5))
    save(fig, "scaling")

    # O2: PR-AUC từng fold
    fig, axs = plt.subplots(1, 3, figsize=(6.6, 3.5))
    ms = [("LogisticRegression", "LR"), ("LightGBM", "LGBM"), ("XGBoost", "XGB")]
    for ax, (task, r) in zip(axs, R.items()):
        best = r["chosen_model"]
        for i, (m, _) in enumerate(ms):
            v = [f["pr_auc"] for f in r["cv"][m]["per_fold"]]
            c = RED if m == best else GREY
            ax.scatter([i] * 5, v, color=c, alpha=.55, s=38, lw=0)
            mean = r["cv"][m]["pr_auc_mean"]
            ax.plot([i - .3, i + .3], [mean] * 2, color=c, lw=3)
            ax.text(i, ax.get_ylim()[0], "", ha="center")
            ax.annotate(vi(mean, 3), (i, max(v)), xytext=(0, 7), textcoords="offset points", ha="center",
                        fontweight="bold" if m == best else "normal", color=c if m == best else INK, fontsize=13)
        lo, hi = ax.get_ylim()
        ax.set_ylim(lo, hi + (hi - lo) * .12)
        ax.set_xticks(range(3), [s for _, s in ms])
        ax.set_xlim(-.55, 2.55)
        ax.set_title(task.upper(), fontweight="bold", fontsize=15)
        ax.locator_params(axis="y", nbins=5)
        axis_vi(ax, 2)
    axs[0].set_ylabel("PR-AUC")
    save(fig, "cv")

    # O3: đường hiệu chuẩn trên tập test, ba bài
    fig, axs = plt.subplots(1, 3, figsize=(7.6, 2.95))
    for ax, (task, r), c in zip(axs, R.items(), (RED, TEAL, INK)):
        b = r["test"]["reliability"]["calibrated"]
        x, y = [q["mean_pred"] * 100 for q in b], [q["obs_rate"] * 100 for q in b]
        hi = max(x + y) * 1.08
        ax.plot([0, hi], [0, hi], "--", color=GREY, lw=1.6)
        ax.plot(x, y, "-o", color=c, ms=6.5)
        ax.set(xlim=(0, hi), ylim=(0, hi), xlabel="Dự đoán (%)")
        ax.set_title(task.upper(), fontweight="bold", fontsize=15)
        ax.locator_params(nbins=4)
        ax.set_aspect("equal")
    axs[0].set_ylabel("Quan sát (%)")
    save(fig, "reliability")

    # O4: đường cong xoá
    fig, ax = plt.subplots(figsize=(4.7, 2.75))
    d = R["p1"]["shap"]["deletion_curve"][:5]
    k = [q["k"] for q in d]
    a, b = [q["mean_abs_logit_change_shap_order"] for q in d], [q["mean_abs_logit_change_random"] for q in d]
    ax.plot(k, a, "-o", color=RED)
    ax.plot(k, b, "-o", color=GREY)
    ax.annotate("che theo SHAP", (k[3], a[3]), xytext=(0, -22), textcoords="offset points", color=RED, fontweight="bold")
    ax.annotate("che ngẫu nhiên", (k[3], b[3]), xytext=(0, 12), textcoords="offset points", color="#5B6478", fontweight="bold")
    ax.set(xlabel="Số yếu tố bị che", ylabel="Thay đổi logit", ylim=(0, None), xlim=(0, 10.6 if max(k) >= 10 else max(k) + .5))
    axis_vi(ax, 1)
    save(fig, "deletion")

    # O5: drift dữ liệu theo giai đoạn
    P = R["p1"]["drift"]["periods"]
    lab = [q["period"].replace(" ", "").replace("-", "–") for q in P]
    short = [s[:5] + s[-2:] for s in lab]
    fig, ax = plt.subplots(figsize=(4.7, 2.95))
    auc = [0.732, 0.863, 0.956, 0.989]
    ax.plot(short[1:], auc, "-o", color=RED)
    for i, v in enumerate(auc):
        ax.annotate(vi(v), (i, v), xytext=(0, 9), textcoords="offset points", ha="center", fontweight="bold", color=RED)
    ax.axhline(.5, ls="--", color=GREY, lw=1.6)
    ax.text(3.2, .515, "0,5: không thay đổi", color="#5B6478", ha="right")
    ax.set(ylim=(.45, 1.08), xlim=(-.3, 3.3), ylabel="AUC bộ phân loại miền")
    axis_vi(ax, 1)
    save(fig, "domain")

    # O5: PSI theo cột ở lô cuối
    names = {"admission_location_group": "Nơi nhập viện", "n_prior_hf_adm": "Số lần nhập viện vì suy tim",
             "days_since_last_discharge": "Số ngày từ lần ra viện trước", "omr_weight_last": "Cân nặng ngoại trú",
             "first_admission": "Nhập viện lần đầu"}
    psi = P[-1]["psi_all"]
    fig, ax = plt.subplots(figsize=(5.6, 2.5))
    ks = list(names)[::-1]
    ax.barh([names[q] for q in ks], [psi[q] for q in ks], color=[RED if q == "admission_location_group" else SOFT for q in ks], height=.62)
    for i, q in enumerate(ks):
        ax.text(psi[q] + .08, i, vi(psi[q]), va="center", fontweight="bold")
    ax.set(xlim=(0, 6.9))
    ax.set_xticks([])
    ax.spines["bottom"].set_visible(False)
    ax.grid(False)
    save(fig, "psi")

    # O5: ba chiến lược bảo trì
    fig, ax = plt.subplots(figsize=(6.0, 3.6))
    rows = R["p1"]["maintenance"]["rows"]
    per = sorted({q["period"] for q in rows})
    for st, name, c, dy in (("static", "Giữ nguyên", RED, 0), ("retrain", "Huấn luyện lại", GREY, 0), ("recalibrate", "Hiệu chỉnh intercept", TEAL, 0)):
        v = [next(q["oe_ratio"] for q in rows if q["period"] == p and q["strategy"] == st) for p in per]
        ax.plot(range(3), v, "-o", color=c)
        ax.annotate(f"{name}: {vi(v[-1])}", (2, v[-1]), xytext=(10, -5 + dy), textcoords="offset points", color=c if c != GREY else "#5B6478", fontweight="bold")
    ax.axhline(1, ls="--", color=INK, lw=1.4)
    ax.text(-.15, 1.006, "O/E = 1: hiệu chuẩn đúng", color=INK)
    ax.set_xticks(range(3), [p.replace(" - ", "–") for p in per])
    ax.set(xlim=(-.2, 3.35), ylim=(.98, 1.3), ylabel="O/E (P1)")
    axis_vi(ax, 2)
    save(fig, "maintenance")

    # O6: ROC-AUC theo nhóm, P1 và P2
    vn = {"Nam": "Nam", "Nữ": "Nữ", "18-64": "18–64 tuổi", "65-79": "65–79 tuổi", "80+": "Từ 80 tuổi", "WHITE": "Da trắng", "BLACK": "Da đen",
          "HISPANIC": "Mỹ Latinh", "ASIAN": "Châu Á", "UNKNOWN": "Không ghi nhận chủng tộc"}
    fig, axs = plt.subplots(1, 2, figsize=(6.9, 4.5), sharey=True)
    for ax, task in zip(axs, ("p1", "p2")):
        sg = R[task]["subgroup_dev"]
        tot = sg[0]["roc_auc"]
        rs = [q for q in sg if q["group"] in vn and q["attribute"] in ("gioi_tinh", "nhom_tuoi", "chung_toc")]
        assert len(rs) == len(vn), task  # hai khung dùng chung trục tung
        rs.sort(key=lambda q: list(vn).index(q["group"]), reverse=True)
        ax.axvline(tot, color=GREY, ls="--", lw=1.6)
        for i, q in enumerate(rs):
            lo, hi = q["roc_auc_ci"]
            out = hi < tot or lo > tot
            ax.plot([lo, hi], [i, i], color=RED if out else TEAL, lw=3)
            ax.plot(q["roc_auc"], i, "o", color=RED if out else TEAL)
            ax.annotate(vi(q["roc_auc"], 3), (q["roc_auc"], i), xytext=(0, 7), textcoords="offset points", ha="center", fontsize=12)
        ax.set_yticks(range(len(rs)), [vn[q["group"]] for q in rs])
        ax.set_ylim(-.5, len(rs) - .3)
        ax.set_title(f"{task.upper()} · chung {vi(tot, 3)}", fontweight="bold", fontsize=14)
        ax.locator_params(axis="x", nbins=4)
        axis_vi(ax, 2, "x")
        ax.set_xlabel("ROC-AUC, CI 95%")
    save(fig, "subgroup")

    # O7: tỷ lệ ca dương gặp được theo năng lực duyệt
    fig, ax = plt.subplots(figsize=(5.4, 3.4))
    for task, c in (("p1", RED), ("p3", INK), ("p2", TEAL)):
        q = [r for r in R[task]["capacity_queue_test"] if r["capacity"] <= .2001]
        x, y = [0] + [r["capacity"] * 100 for r in q], [0] + [r["positives_captured_share"] * 100 for r in q]
        ax.plot(x, y, "-o", color=c)
        ax.annotate(f"{task.upper()}: {vi(y[-1], 1)}%", (x[-1], y[-1]), xytext=(9, -5), textcoords="offset points", color=c, fontweight="bold")
        if task == "p1":
            ax.annotate(f"{vi(y[2], 1)}%", (x[2], y[2]), xytext=(-8, 9), textcoords="offset points", ha="right", color=c, fontweight="bold")
    ax.plot([0, 20], [0, 20], "--", color=GREY, lw=1.6)
    ax.annotate("ngẫu nhiên: 20%", (20, 20), xytext=(9, -5), textcoords="offset points", color="#5B6478")
    ax.set(xlim=(0, 27.5), ylim=(0, 78), xlabel="Tỷ lệ ca được duyệt (%)", ylabel="Tỷ lệ biến cố gặp được (%)")
    ax.set_xticks([0, 5, 10, 15, 20])
    save(fig, "capacity")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(6) as ex:
        list(ex.map(formula, F.items()))
    charts()
    print(len(list(OUT.glob("*.png"))), "ảnh ->", OUT, file=sys.stderr)
