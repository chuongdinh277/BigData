"""Biểu đồ cho bộ slide cuối (build_final_deck.js), màu tím của nhóm. Chạy: python report/slides/make_final_assets.py"""
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import make_objective_assets as m  # noqa: E402
from make_objective_assets import plt, vi  # noqa: E402

V3 = m.OUT
m.OUT = Path(__file__).parent / "assets" / "final"
m.OUT.mkdir(parents=True, exist_ok=True)
IND, TEAL, GREY, RED = "#2E2B9F", "#1F6F6A", "#6B7280", "#B3261E"
m.INK, m.RED, m.SOFT = "#1F2233", IND, "#A5A3D6"
m.charts()
for f in [*V3.glob("f_*.png"), *V3.glob("ui_*.png")]:
    shutil.copy(f, m.OUT / f.name)


def labels(ax, bars, d, size=13):
    for b in bars:
        ax.annotate(vi(b.get_height(), d), (b.get_x() + b.get_width() / 2, b.get_height()), xytext=(0, 4), textcoords="offset points", ha="center", fontsize=size, fontweight="bold")


def hbar(name, names, v, d, title, color, size, lim):
    fig, ax = plt.subplots(figsize=size)
    ax.barh(names[::-1], v[::-1], color=color, height=.55)
    for i, x in enumerate(v[::-1]):
        ax.annotate(vi(x, d), (x, i), xytext=(6, 0), textcoords="offset points", va="center", fontweight="bold")
    ax.set(xlim=(0, lim))
    ax.grid(axis="y", visible=False)
    ax.xaxis.set_visible(False)
    ax.spines["bottom"].set_visible(False)
    ax.set_title(title, fontsize=14)
    m.save(fig, name)


hbar("funnel", ["labevents toàn bộ", "20 xét nghiệm cần dùng", "thuộc cohort suy tim", "trong cửa sổ [−6h, +24h]"], [158.37, 61.94, 20.27, 2.59], 2, "Phễu xét nghiệm P1 (triệu dòng)", IND, (7.4, 3.9), 180)
top = m.res("p1")
hbar("shap_top", ["Tuổi", "Số xét nghiệm trong 24h", "Thiếu sinh hiệu", "Nằm ICU 24h đầu", "Bạch cầu thấp nhất", "RDW thấp nhất", "Albumin đầu tiên"], [.2932, .2661, .1547, .1506, .1406, .1000, .0944], 2, "Yếu tố quan trọng nhất, P1 (trung bình |SHAP|)", TEAL, (6.6, 3.7), .33)

fig, axs = plt.subplots(1, 2, figsize=(8.5, 3.8), width_ratios=[1.6, 1])
for ax, x, v, c, t in ((axs[0], ["1 lõi", "2 lõi", "4 lõi", "8 lõi"], [678.7, 391.3, 250.2, 193.4], IND, "Một máy EC2 (giây)"), (axs[1], ["1 node", "2 node"], [445.2, 269.3], TEAL, "Cụm EMR (giây)")):
    labels(ax, ax.bar(x, v, color=c, width=.5), 1)
    ax.grid(axis="x", visible=False)
    ax.set_title(t, fontsize=14)
    ax.set_ylim(0, 760)
m.save(fig, "scale_bars")


def group(name, cats, series, d, title, ylim, size=(7.4, 4.2)):
    fig, ax = plt.subplots(figsize=size)
    w = .8 / len(series)
    for i, (lab, v, c) in enumerate(series):
        labels(ax, ax.bar([k + (i - (len(series) - 1) / 2) * w for k in range(len(cats))], v, width=w * .94, color=c, label=lab), d, 12)
    ax.set_xticks(range(len(cats)), cats)
    ax.set_ylim(*ylim)
    ax.grid(axis="x", visible=False)
    ax.yaxis.set_major_locator(m.matplotlib.ticker.MultipleLocator(.1))
    m.axis_vi(ax, 1)
    ax.set_title(title, fontsize=14)
    ax.legend(loc="upper center", bbox_to_anchor=(.5, -.08), ncol=len(series), frameon=False, fontsize=13)
    m.save(fig, name)


R = {t: m.res(t) for t in ("p1", "p2", "p3")}
group("prauc_test", ["P1", "P2", "P3"], [("Hồi quy logistic", [.303, .408, .302], GREY), ("LightGBM", [.327, .415, .332], TEAL), ("XGBoost", [.344, .414, .353], IND)], 3, "PR-AUC trên tập test", (0, .5), (6.4, 4.1))
group("clinical", ["P1 · GWTG-HF", "P2 · HOSPITAL", "P2 · LACE"], [("Thang điểm lâm sàng", [.629, .643, .607], GREY), ("Mô hình của nhóm", [.836, .680, .680], IND)], 3, "ROC-AUC trên cùng tập ca (trục bắt đầu từ 0,5)", (.5, .9), (7.4, 4.3))

fig, ax = plt.subplots(figsize=(7.4, 4.1))
bars = (ax.bar(["Nam", "Nữ", "18–64", "65–79", "80+", "Medicaid", "Medicare", "BH tư", "ICD-9", "ICD-10"], [.846, .869, .860, .871, .830, .839, .851, .871, .854, .857], color=IND, width=.62))
for b in bars:
    ax.annotate(vi(b.get_height(), 2), (b.get_x() + b.get_width() / 2, .76), ha="center", color="white", fontsize=14, fontweight="bold")
ax.axhline(.856, ls="--", color=RED, lw=1.6)
ax.set_ylim(.7, .9)
ax.yaxis.set_major_locator(m.matplotlib.ticker.MultipleLocator(.05))
ax.tick_params(axis="x", labelsize=12)
ax.grid(axis="x", visible=False)
m.axis_vi(ax, 2)
ax.set_title("ROC-AUC P1 trên tập test theo nhóm (nét đứt: tổng thể 0,856; trục từ 0,7)", fontsize=14)
m.save(fig, "groups")

fig, ax = plt.subplots(figsize=(4.9, 3.9))
labels(ax, ax.bar(["Lớp sống", "Lớp tử vong"], [90.0, 89.8], color=TEAL, width=.5), 1, 15)
ax.axhline(90, ls="--", color=RED, lw=1.6)
ax.set_ylim(0, 108)
ax.grid(axis="x", visible=False)
ax.set_title("Độ phủ conformal P1 (%), mục tiêu 90%", fontsize=14)
m.save(fig, "coverage")
for x in top["robustness_test"]:
    print({k: v for k, v in x.items() if not isinstance(v, (dict, list))})
print("ok")
