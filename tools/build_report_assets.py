"""Sinh bảng LaTeX + chép hình cho báo cáo (report/) từ kết quả đã chạy — không chép tay con số.

    python tools/build_report_assets.py            # đọc results/ (dữ liệu thật, sau khi đẩy từ EC2)
    python tools/build_report_assets.py --demo     # đọc artifacts/demo_results/ (dữ liệu giả, để thử bố cục)

Mỗi bảng ghi ra report/generated/<tên>.tex; bảng nào chưa có dữ liệu thì ghi một hộp "chờ kết quả" để báo cáo vẫn
biên dịch được. Hình chép vào report/figures/<task>/. Khi dùng --demo, mọi bảng có chú thích DỮ LIỆU GIẢ.
"""
from __future__ import annotations

import argparse
import csv
import json
import math
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / "report"
GEN = REPORT / "generated"
TASKS = {"p1": "P1 · Tử vong trong viện", "p2": "P2 · Tái nhập viện 30 ngày", "p3": "P3 · Tử vong 90 ngày"}
DEMO_NOTE = ""


# Mã nội bộ (không dấu, có gạch dưới) → nhãn tiếng Việt hiển thị trong bảng
LABELS = {
    # trục nhóm bệnh nhân
    "gioi_tinh": "Giới tính", "nhom_tuoi": "Nhóm tuổi", "giai_doan": "Giai đoạn", "chung_toc": "Chủng tộc",
    "bao_hiem": "Bảo hiểm", "bao_hiem_x_icu": "Bảo hiểm $\\times$ ICU", "gioi_x_tuoi": "Giới $\\times$ tuổi",
    "loai_nhap_vien": "Loại nhập viện", "phien_ban_icd": "Phiên bản ICD", "muc_thieu_du_lieu": "Mức thiếu dữ liệu",
    "suy_tim_chinh": "Suy tim chính/phụ", "co_ntprobnp": "Có đo NT-proBNP", "noi_xuat_vien": "Nơi xuất viện",
    "icu_24h": "Nằm ICU 24 giờ đầu", "icu_trong_dot": "Nằm ICU trong lượt",
    # kịch bản che dữ liệu
    "mnar_xet_nghiem_xau": "Che giá trị xấu (MNAR)", "tat_ca_ngau_nhien": "Che ngẫu nhiên mọi nhóm",
    "top5_shap": "Top-5 SHAP", "xet_nghiem_co_ban": "Xét nghiệm cơ bản", "xet_nghiem_dac_hieu": "Xét nghiệm đặc hiệu",
    "sinh_hieu_icu": "Sinh hiệu ICU", "omr_ngoai_tru": "Đo lường ngoại trú", "tien_su": "Tiền sử",
    # cách xử lý thiếu
    "median_co": "Trung vị + cờ thiếu", "median_khong_co": "Trung vị, không cờ", "nan_goc": "Giữ NaN", "mice": "MICE",
    # ablation Spark
    "full": "Đầy đủ", "no_aqe": "Tắt AQE", "no_broadcast": "Tắt broadcast", "no_aqe_no_broadcast": "Tắt AQE và broadcast",
    # bảo trì, hiệu chuẩn
    "static": "Giữ nguyên", "recalibrate": "Hiệu chỉnh lại", "retrain": "Huấn luyện lại",
    "none": "Không", "platt": "Platt", "isotonic": "Isotonic",
}


def esc(s) -> str:
    import re
    s = str(s)
    if s == "LogisticRegression":
        s = "Hồi quy logistic"
    for a, b in (("\\", r"\textbackslash{}"), ("&", r"\&"), ("%", r"\%"), ("_", r"\_"), ("#", r"\#"),
                 ("$", r"\$"), ("×", r"$\times$"), ("≥", r"$\geq$"), ("≤", r"$\leq$"), ("→", r"$\rightarrow$"),
                 ("−", "$-$"), ("<", r"$<$"), (">", r"$>$"), ("≠", r"$\neq$")):
        s = s.replace(a, b)
    s = re.sub(r"(\d) ?- ?(\d)", r"\1--\2", s)          # 2008 - 2010, 18-64 → gạch nối en
    s = re.sub(r"\bICD(9|10)\b", r"ICD-\1", s)
    return s


def lab(s) -> str:
    """Nhãn hiển thị cho mã nội bộ; mã chưa có nhãn thì in bằng font máy."""
    s = str(s)
    if s in LABELS:
        return LABELS[s]
    if " = " in s:                                          # "chung_toc = UNKNOWN"
        a, b = s.split(" = ", 1)
        return f"{lab(a)} = {esc(b)}"
    return code(s) if "_" in s else esc(s)


def code(s) -> str:
    """Tên cột, tên biến: font máy, cho phép xuống dòng sau dấu gạch dưới."""
    return r"\texttt{" + esc(s) + "}"


def vn(txt: str) -> str:
    """Kiểu số tiếng Việt: dấu phẩy thập phân, dấu chấm ngăn nghìn (12.345,67)."""
    out = txt.replace(",", "\x00").replace(".", ",").replace("\x00", ".")
    return "$-$" + out[1:] if out.startswith("-") else out


def f(v, d=3) -> str:
    if v is None or (isinstance(v, float) and (math.isnan(v) or math.isinf(v))):
        return "--"
    if isinstance(v, (int,)) and not isinstance(v, bool):
        return vn(f"{v:,}")
    try:
        return vn(f"{float(v):.{d}f}")
    except (TypeError, ValueError):
        return esc(v)


def ci_(lo, hi, d=3) -> str:
    """Khoảng tin cậy; dấu chấm phẩy vì dấu phẩy đã là dấu thập phân."""
    return f"[{f(lo, d)}; {f(hi, d)}]"


def pct(v, d=1) -> str:
    return "--" if v is None or (isinstance(v, float) and math.isnan(v)) else vn(f"{100 * float(v):.{d}f}") + "\\%"


def table(name: str, caption: str, head: list[str], rows: list[list[str]], wide: bool = False, align: str | None = None,
          note: str = "", group: bool = True) -> None:
    """Bảng kiểu IEEE: chú thích trên, booktabs, tiêu đề cột số căn giữa, số căn phải.

    group=True: cột đầu lặp lại (P1, P1, …) chỉ in ở dòng đầu mỗi nhóm, các nhóm cách nhau một khoảng nhỏ.
    wide=True: bảng hai cột trải đều đúng bề rộng trang.
    """
    import re
    env = "table*" if wide else "table"
    def numeric(cell: str) -> bool:
        t = re.sub(r"\\textbf\{|\\multicolumn\{1\}\{c\}\{|\\%|\$\\pm\$|\$\\times\$|\$-\$|[{}]", "", cell).strip()
        return t in ("--", "") or bool(re.fullmatch(r"\[?[+\-]?[\d.,]+%?(\s*[±]?\s*\[?[+\-]?[\d.,]+%?[;]?\s*[+\-]?[\d.,]*\]?)*×?",
                                                     t.replace(" ", "")))
    if align is None:                                     # tự nhận: cột toàn số → căn phải, còn lại căn trái
        align = "".join("r" if i and sum(numeric(r[i]) for r in rows) >= 0.7 * len(rows) else "l"
                        for i in range(len(head)))
    kinds = re.sub(r"\{[^{}]*\}", "", align)              # "lp{0.3\textwidth}r" → "lpr": kiểu từng cột
    # cột p{...} căn trái, không dàn đều (tránh khoảng trắng lớn giữa các từ)
    align = align.replace("p{", r">{\raggedright\arraybackslash}p{")
    hdr = [(r"\multicolumn{1}{c}{" + h + "}") if i < len(kinds) and kinds[i] in "rc" else h for i, h in enumerate(head)]
    # chỉ gộp khi cột đầu thật sự lặp lại (P1, P1, …, P2, …)
    group = group and len(head) > 2 and len({r[0] for r in rows}) < len(rows)
    lines, prev = [], None
    for r in rows:
        r = list(r)
        if group and prev is not None:
            if r[0] == prev:
                r[0] = ""                                 # cùng bài toán: không in lại
            else:
                lines.append(r"\addlinespace[3pt]")       # sang bài toán mới: cách một khoảng
                prev = r[0]
        else:
            prev = r[0]
        lines.append(" & ".join(r) + r" \\")
    body = "\n".join(lines)
    cap = caption + (DEMO_NOTE if DEMO_NOTE else "")
    note_tex = f"\n\\par\\vspace{{2pt}}{{\\footnotesize {note}}}" if note else ""
    if wide and len(head) >= 7:            # bảng nhiều cột: trải đều bề rộng trang
        tab_open = f"\\begin{{tabular*}}{{\\textwidth}}{{@{{\\extracolsep{{\\fill}}}}{align}@{{}}}}"
        tab_close = "\\end{tabular*}"
    else:
        tab_open, tab_close = f"\\begin{{tabular}}{{{align}}}", "\\end{tabular}"
    tex = (f"\\begin{{{env}}}[!t]\n\\centering\\footnotesize\n\\caption{{{cap}}}\\label{{tab:{name}}}\n"
           f"{tab_open}\n\\toprule\n{' & '.join(hdr)} \\\\\n\\midrule\n{body}\n\\bottomrule\n{tab_close}{note_tex}\n\\end{{{env}}}\n")
    (GEN / f"{name}.tex").write_text(tex, encoding="utf-8")


def pending(name: str, caption: str, why: str) -> None:
    (GEN / f"{name}.tex").write_text(
        f"\\begin{{table}}[!t]\\centering\\footnotesize\\caption{{{caption}}}\\label{{tab:{name}}}\n"
        f"\\fbox{{\\parbox{{0.92\\columnwidth}}{{\\centering Chờ kết quả: {why}}}}}\n\\end{{table}}\n", encoding="utf-8")


def load(p: Path):
    return json.loads(p.read_text(encoding="utf-8").replace("NaN", "null")) if p.exists() else None


# ---------------------------------------------------------------- dữ liệu (đã kiểm chứng)
def data_tables() -> None:
    v = load(ROOT / "results/data/verified_v1.json")
    if not v:
        return
    table("cohort_funnel", "Phễu chọn cohort suy tim từ MIMIC-IV v3.1",
          ["Bước", "Điều kiện", "Bệnh nhân", "Lượt nhập viện"],
          [[s["step"], esc(s["rule"]), f(s["patients"]), f(s["admissions"])] for s in v["cohort_funnel"]])
    table("labels", "Ba bài toán dự đoán: quần thể và nhãn", ["Bài", "Mốc dự đoán", "Lượt", "Bệnh nhân", "Ca dương", "Tỷ lệ"],
          [[l["task"].upper(), esc(l["index_time"]), f(l["admissions"]), f(l["patients"]), f(l["positives"]),
            pct(l["positive_rate"], 2)] for l in v["labels"]])
    table("v11_fixes", "Lỗi đọc giá trị bị chặn của máy xét nghiệm, sửa ở Dataset v1.1",
          ["Vấn đề", "Bị ảnh hưởng", "Trên tổng", "Tỷ lệ"],
          [[esc(i["issue"]), f(i["affected"]), f(i["of"]), pct(i["share"]) if i["share"] is not None else "--"]
           for i in v["data_issues_fixed_in_v1_1"]], align="p{0.46\\columnwidth}rrr")
    table("year_groups", "Lô thời gian (anchor\\_year\\_group) của P1 và tỷ lệ tử vong",
          ["Giai đoạn", "Lượt", "Ca dương", "Tỷ lệ"],
          [[esc(r["group"]), f(r["n"]), f(r["positives"]), pct(r["rate"], 2)] for r in v["by_year_group_p1"]])
    s = v["split_p1"]
    table("split_p1", "Chia tập P1 theo bệnh nhân (70/15/15, seed 42, khoá sha256)",
          ["Tập", "Bệnh nhân", "Lượt", "Ca dương"],
          [[k, f(s[k]["patients"]), f(s[k]["rows"]), f(s[k]["positives"])] for k in ("train", "validation", "test")])
    miss = {k: x for k, x in v["missing_rate_p1"].items() if isinstance(x, (int, float))}
    table("missing_p1", "Tỷ lệ thiếu của các đặc trưng P1 (Dataset v1, trước sửa giá trị bị chặn)",
          ["Đặc trưng", "Tỷ lệ thiếu"], [[code(k), pct(x)] for k, x in sorted(miss.items(), key=lambda t: -t[1])])


def feature_dictionary() -> None:
    """Từ điển 20 xét nghiệm + 7 sinh hiệu (từ cấu hình, không phải dữ liệu bệnh nhân)."""
    import yaml
    cfg = yaml.safe_load((ROOT / "configs/feature_items.yaml").read_text(encoding="utf-8"))
    rows = [[code(k), ", ".join(map(str, v["itemids"])), esc(v.get("unit_hint") or "--"),
             f"{v['valid_range'][0]}--{v['valid_range'][1]}", "first, min, max, last, missing"] for k, v in cfg["labs"].items()]
    rows += [[code(k), ", ".join(map(str, v["itemids"])), esc(v.get("output_unit") or v.get("unit_hint") or "--"),
              f"{v['valid_range'][0]}--{v['valid_range'][1]}", ", ".join(code(c) for c in v["feature_columns"])] for k, v in cfg["vitals"].items()]
    table("feature_dictionary", "Từ điển xét nghiệm (hosp/labevents) và sinh hiệu ICU (icu/chartevents) dùng làm đặc trưng",
          ["Biến", "itemid", "Đơn vị", "Khoảng hợp lệ", "Cột đặc trưng"], rows, wide=True, align=r"lllrp{0.36\textwidth}")


def model_table() -> None:
    rows = []
    for name in ("logistic", "xgboost_v1_1", "lightgbm_v1_1", "xgboost", "lightgbm"):
        p = ROOT / "results/models" / f"{name}.csv"
        if not p.exists():
            continue
        for r in csv.DictReader(p.open(encoding="utf-8")):
            rows.append(r)
    ver = "v1_1" if any(r["data_version"] == "v1_1" for r in rows) else "v1"
    rows = [r for r in rows if r["data_version"] == ver]
    if not rows:
        return pending("model_comparison", "So sánh mô hình trên validation P1", "results/models/*.csv")
    rows.sort(key=lambda r: -float(r["pr_auc"]))
    table("model_comparison", f"So sánh mô hình trên tập validation P1 (Dataset {ver.replace('_', '.')}, chưa mở test)",
          ["Lần chạy", "Mô hình", "PR-AUC", "ROC-AUC", "F1", "Brier"],
          [[code(r["case_id"]), esc(r["model"]), f(r["pr_auc"], 4), f(r["roc_auc"], 4), f(r["f1"], 4), f(r["brier"], 4)]
           for r in rows], wide=True)


# ---------------------------------------------------------------- độ tin cậy (results.json từng bài)
def trust_tables(src: Path) -> None:
    R = {t: load(src / t / "results.json") for t in TASKS}
    have = {t: r for t, r in R.items() if r}
    if not have:
        names = {"cv": "CV 5 fold theo bệnh nhân", "paired": "Bootstrap ghép cặp", "baselines": "Mốc sàn và thang điểm lâm sàng",
                 "calibration": "Chọn phương pháp hiệu chuẩn", "thresholds": "Ngưỡng mức nguy cơ", "shap_checks": "Kiểm chứng SHAP",
                 "shap_top_p1": "Đặc trưng SHAP lớn nhất (P1)", "shap_top_p2": "Đặc trưng SHAP lớn nhất (P2)",
                 "shap_top_p3": "Đặc trưng SHAP lớn nhất (P3)", "robustness": "Che ngẫu nhiên thông tin",
                 "sensitivity": "Phân tích độ nhạy C0--C6", "subgroup_gaps": "Chênh lệch giữa nhóm",
                 "worst_group": "Nhóm hiệu chuẩn kém nhất", "subgroup_p1": "Hiệu năng P1 theo nhóm", "drift": "Drift theo lô",
                 "drift_features": "Đặc trưng trôi nhiều nhất", "maintenance": "Ba chiến lược bảo trì", "review": "Hàng đợi review",
                 "capacity": "Ngưỡng theo năng lực xem"}
        for n, c in names.items():
            pending(n, c, r"results/trust/<task>/results.json (lượt B, đã chạy trên EC2)")
        pending("test", "Kết quả trên tập test", "lượt D (mở test một lần sau buổi họp chốt mô hình)")
        return
    # CV + so sánh ghép cặp
    rows = []
    for t, r in have.items():
        prev = r["dev"]["positives"] / r["dev"]["rows"]
        for m, c in sorted(r["cv"].items(), key=lambda kv: -kv[1]["pr_auc_mean"]):
            mark = r"\textbf{" + esc(m) + "}" if m == r["chosen_model"] else esc(m)
            rows.append([t.upper(), mark, f"{f(c['pr_auc_mean'])} $\\pm$ {f(c['pr_auc_sd'])}",
                         vn(f"{c['pr_auc_mean'] / prev:.1f}") + "$\\times$", f"{f(c['roc_auc_mean'])} $\\pm$ {f(c['roc_auc_sd'])}",
                         f(c["brier_mean"], 4)])
    table("cv", "CV 5 fold theo bệnh nhân trên train+validation (mô hình được chọn in đậm)",
          ["Bài", "Mô hình", "PR-AUC", "Lift", "ROC-AUC", "Brier"], rows, wide=True)
    rows = []
    for t, r in have.items():
        mc = r.get("model_comparison") or {}
        for m, v in (mc.get("vs") or {}).items():
            d = v["pr_auc"]
            rows.append([t.upper(), esc(mc["reference"]), esc(m), vn(f"{d['diff']:+.4f}"),
                         "[" + vn(f"{d['ci95'][0]:+.4f}") + "; " + vn(f"{d['ci95'][1]:+.4f}") + "]", "có" if d["significant"] else "không"])
    table("paired", "Bootstrap ghép cặp theo bệnh nhân: $\\Delta$PR-AUC = mô hình CV tốt nhất $-$ mô hình so sánh",
          ["Bài", "Tốt nhất", "So với", "$\\Delta$PR-AUC", "CI 95\\%", "Ý nghĩa"], rows, wide=True)
    rows = []
    for t, r in have.items():
        for b in r.get("baselines_dev") or []:
            rows.append([t.upper(), esc(b["baseline"]), pct(b.get("coverage")), f(b.get("roc_auc")), f(b.get("pr_auc")),
                         f(b.get("model_roc_auc_same_subset")), f(b.get("model_pr_auc_same_subset"))])
    table("baselines", "Mốc sàn và thang điểm lâm sàng so với mô hình trên cùng tập con (dev, ngoài fold)",
          ["Bài", "Mốc", "Phủ", "ROC", "PR", "ROC mô hình", "PR mô hình"], rows, wide=True)
    # hiệu chuẩn
    rows = []
    for t, r in have.items():
        ch = r["chosen_model"]
        cal = r["calibration"][ch]
        for meth, v in cal["comparison"].items():
            name = (r"\textbf{" + lab(meth) + "}") if meth == cal["method"] else lab(meth)
            rows.append([t.upper(), name, f(v["brier"], 4), f(v["ece"], 4), f(v["calibration_slope"], 2), f(v["oe_ratio"], 2)])
    table("calibration", "Chọn phương pháp hiệu chuẩn bằng cross-fitting (phương pháp được chọn in đậm)",
          ["Bài", "Phương pháp", "Brier", "ECE", "Slope", "O/E"], rows)
    rows = []
    for t, r in have.items():
        th = r["thresholds"]
        for k, level in (("at_medium", "MEDIUM"), ("at_high", "HIGH")):
            v = th[k]
            rows.append([t.upper(), level, f(v["threshold"], 3), pct(v["flag_rate"]), pct(v["recall"]), pct(v["precision"]),
                         f(1 / v["precision"], 1) if v.get("precision") else "--"])
    table("thresholds", "Ngưỡng mức nguy cơ trên xác suất đã hiệu chuẩn (dev, ngoài fold)",
          ["Bài", "Mức", "Ngưỡng", "\\% cảnh báo", "Độ nhạy", "PPV", "NNE"], rows)
    # SHAP
    rows = []
    for t, r in have.items():
        s = r["shap"]
        k5 = next((d for d in s["deletion_curve"] if d["k"] == 5), {})
        ok = sum(1 for p in s.get("plausibility", []) if p.get("verdict") == "đúng chiều")
        rows.append([t.upper(), esc(s["method"]), vn(f"{s['additivity_max_error']:.1e}"), f(s["fold_stability"]["spearman_mean"], 2),
                     f(s["fold_stability"]["jaccard_top20_mean"], 2), f(k5.get("ratio_shap_vs_random"), 1),
                     f"{ok}/{len(s.get('plausibility', []))}"])
    table("shap_checks", "Kiểm chứng giải thích SHAP", ["Bài", "Phương pháp", "Sai số cộng", "Spearman fold", "Jaccard top-20",
                                                        "Che top-5", "Đúng chiều"], rows, wide=True)
    for t, r in have.items():
        top = r["shap"]["top_features"][:12]
        table(f"shap_top_{t}", f"12 đặc trưng ảnh hưởng nhất ({esc(TASKS[t])}, mean |SHAP|)", ["Đặc trưng", "mean |SHAP|"],
              [[code(x["feature"]), f(x["mean_abs_shap"], 4)] for x in top])
    # thiếu dữ liệu + độ nhạy
    rows = []
    for t, r in have.items():
        for x in r["robustness_dev"]:
            if abs(x["rate"] - 0.5) < 1e-9:
                rows.append([t.upper(), lab(x["scenario"]), f(x["pr_auc"]), vn(f"{x['pr_auc_drop_pct']:.1f}") + "\\%", f(x["oe_ratio"], 2)])
    table("robustness", "Che ngẫu nhiên 50\\% thông tin theo nhóm (dev, ngoài fold)", ["Bài", "Nhóm bị che", "PR-AUC", "Giảm", "O/E"], rows)
    rows = []
    for t, r in have.items():
        for x in r.get("sensitivity") or []:
            rows.append([t.upper(), esc(x["code"]), esc(x["question"]), f(x.get("n")),
                         f(x.get("pr_auc")), f(x.get("pr_auc_lift"), 2), f(x.get("oe_ratio"), 2)])
    table("sensitivity", "Phân tích độ nhạy theo giới hạn của dữ liệu (C0--C6)", ["Bài", "Mã", "Câu hỏi", "n", "PR-AUC", "Lift", "O/E"],
          rows, wide=True, align=r"llp{0.5\textwidth}rrrr")
    # nhóm con
    rows = []
    for t, r in have.items():
        for x in r.get("fairness_test") or r.get("fairness_dev") or []:
            rows.append([t.upper(), lab(x["attribute"]), str(x["n_groups"]), f(x["roc_auc_gap"]), pct(x["recall_gap"]),
                         f(x["oe_ratio_min"], 2), f(x["oe_ratio_max"], 2), esc(x["worst_roc_group"])])
    table("subgroup_gaps", "Chênh lệch giữa các nhóm bệnh nhân (lớn nhất $-$ nhỏ nhất)",
          ["Bài", "Trục", "Nhóm", "$\\Delta$ROC", "$\\Delta$độ nhạy", "O/E min", "O/E max", "Nhóm ROC thấp nhất"], rows, wide=True)
    rows = []
    for t, r in have.items():
        w = r.get("worst_group_dev")
        if w:
            b, a = w["before"], w["after_group_recalibration"]
            rows.append([t.upper(), lab(w["attribute"]) + " = " + esc(w["group"]), f(w["n"]), f(b["oe_ratio"], 2), f(a["oe_ratio"], 2),
                         f(b["ece"], 3), f(a["ece"], 3), f(w["causes"]["roc_auc_group"])])
    if rows:
        table("worst_group", "Nhóm hiệu chuẩn kém nhất: trước và sau hiệu chuẩn lại theo nhóm (cross-fit)",
              ["Bài", "Nhóm", "n", "O/E trước", "O/E sau", "ECE trước", "ECE sau", "ROC nhóm"], rows, wide=True)
    # nhóm con chi tiết (P1)
    r1 = have.get("p1")
    if r1:
        sg = r1.get("subgroup_test") or r1.get("subgroup_dev") or []
        rows = []
        for x in sg:
            ci = x.get("roc_auc_ci")
            roc = f"{f(x.get('roc_auc'))} {ci_(ci[0], ci[1])}" if ci else f(x.get("roc_auc"))
            rows.append([lab(x["attribute"]), esc(x["group"]), f(x["n"]), f(x.get("n_pos")) if x.get("n_pos") is not None else "$<$10",
                         roc, f(x.get("pr_auc_lift"), 1), f(x.get("oe_ratio"), 2), pct(x.get("recall")), pct(x.get("fpr"))])
        table("subgroup_p1", r"Hiệu năng P1 theo từng nhóm bệnh nhân (CI 95\% bootstrap theo bệnh nhân)",
              ["Trục", "Nhóm", "n", "Dương", "ROC-AUC [CI]", "Lift", "O/E", "Độ nhạy", "FPR"], rows, wide=True)
        rows = []
        for per in r1["drift"]["periods"][1:]:
            dc = per.get("domain_classifier") or {}
            top = ", ".join(code(t["feature"]) for t in (dc.get("top_features") or [])[:4])
            over = ", ".join(code(x) for x in (per.get("features_over_null") or [])[:4]) or "--"
            rows.append([esc(per["period"]), f(dc.get("auc")), over, top])
        table("drift_features", "Đặc trưng trôi nhiều nhất theo lô (P1): vượt ngưỡng PSI null và quan trọng nhất với bộ phân loại miền",
              ["Giai đoạn", "AUC miền", "PSI vượt ngưỡng null", "Bộ phân loại miền dựa vào"], rows, wide=True,
              align=r"lrp{0.32\textwidth}p{0.36\textwidth}")
    # drift
    rows = []
    for t, r in have.items():
        for p in r["drift"]["periods"]:
            dc = (p.get("domain_classifier") or {}).get("auc")
            rows.append([t.upper(), esc(p["period"]), f(p["n"]), pct(p["positive_rate"]), f(p["oe_ratio"], 2),
                         str(p.get("n_features_over_null", "--")), f(dc) if dc else "tham chiếu", f(p["score_psi"]), esc(p["status"])])
    table("drift", "Drift dữ liệu theo lô thời gian (tham chiếu 2008--2010)",
          ["Bài", "Giai đoạn", "n", "Tỷ lệ dương", "O/E", "\\#PSI>null", "AUC miền", "PSI điểm", "Trạng thái"], rows, wide=True)
    rows = []
    for t, r in have.items():
        m = r.get("maintenance") or {}
        for x in m.get("rows", []):
            rows.append([t.upper(), esc(x["period"]), lab(x["strategy"]), f(x["pr_auc"]), f(x["roc_auc"]), f(x["oe_ratio"], 2), f(x["ece"], 3)])
    table("maintenance", "Drift mô hình và 3 chiến lược bảo trì (huấn luyện 2008--2013, đánh giá các lô sau)",
          ["Bài", "Giai đoạn", "Chiến lược", "PR-AUC", "ROC-AUC", "O/E", "ECE"], rows, wide=True)
    # review
    rows = []
    for t, r in have.items():
        rv, cv = r["review_dev"], r.get("confidence_validation_dev") or {}
        lc, cf = cv.get("low_confidence", {}), cv.get("confident", {})
        rows.append([t.upper(), pct(rv["flagged_share"]), pct(rv["deaths_captured_share"]), pct(rv["death_rate_in_queue"]),
                     pct(rv["death_rate_not_flagged"]), f(lc.get("brier"), 4), f(cf.get("brier"), 4)])
    table("review", "Hàng đợi xem xét thủ công trên dev (ngoài fold)",
          ["Bài", "\\% gắn cờ", "\\% ca dương bắt", "Tỷ lệ dương trong hàng", "ngoài hàng", "Brier tin cậy thấp", "Brier còn lại"],
          rows, wide=True)
    # năng lực review: xem top x% ca nguy cơ cao nhất bắt được bao nhiêu ca dương
    rows = []
    for t, r in have.items():
        cap = {round(c["review_share"], 2): c for c in r.get("capacity_dev") or []}
        th = r["thresholds"]["at_high"]
        row = [t.upper(), pct(th["flag_rate"], 0), pct(th["recall"], 0)]
        for k in (0.05, 0.1, 0.2):
            c = cap.get(k)
            row += [pct(c["positives_captured_share"], 0) if c else "--", pct(c["positive_rate_in_queue"], 0) if c else "--"]
        rows.append(row)
    table("capacity", "Ngưỡng tối đa F1 so với ngưỡng theo năng lực xem (dev, ngoài fold): \\% ca dương bắt được và PPV",
          ["Bài", "Cảnh báo F1", "Bắt (F1)", "Bắt top 5\\%", "PPV", "Bắt top 10\\%", "PPV", "Bắt top 20\\%", "PPV"], rows, wide=True)
    # test
    rows = []
    for t, r in have.items():
        te = r.get("test")
        if not te:
            continue
        for m, v in te["models"].items():
            mm, ci = v["metrics"], v["ci95"]
            name = r"\textbf{" + esc(m) + "}" if m == r["chosen_model"] else esc(m)
            rows.append([t.upper(), name, f"{f(mm['pr_auc'])} {ci_(ci['pr_auc'][0], ci['pr_auc'][1])}",
                         f"{f(mm['roc_auc'])} {ci_(ci['roc_auc'][0], ci['roc_auc'][1])}", f(mm["f1"]), f(mm["brier"], 4),
                         f(mm.get("oe_ratio"), 2)])
    if rows:
        table("test", "Kết quả trên tập test (mở một lần) kèm CI 95\\% bootstrap theo bệnh nhân",
              ["Bài", "Mô hình", "PR-AUC [CI]", "ROC-AUC [CI]", "F1", "Brier", "O/E"], rows, wide=True)
    else:
        pending("test", "Kết quả trên tập test", "lượt D (mở test một lần sau buổi họp chốt mô hình)")
    # hình
    for t in have:
        fig_src, fig_dst = src / t / "figures", REPORT / "figures" / t
        if fig_src.exists():
            fig_dst.mkdir(parents=True, exist_ok=True)
            for png in fig_src.glob("*.png"):
                shutil.copy2(png, fig_dst / png.name)


def bench_tables() -> None:
    b = ROOT / "results/benchmark"
    sizes = load(b / "table_sizes.json")
    if sizes:
        gb = lambda x: vn(f"{x / 1e9:.2f}") if x else "--"  # noqa: E731
        table("table_sizes", "Quy mô các bảng MIMIC-IV v3.1 dùng trong pipeline",
              ["Bảng", "Mô-đun", "Số dòng", "Bronze (GB, nén)", "Silver (GB, Parquet)"],
              [[code(r["table"]), code(r["module"]), f(r["rows"]), gb(r.get("bronze_gz_bytes")), gb(r.get("silver_parquet_bytes"))]
               for r in sorted(sizes, key=lambda r: -(r["rows"] or 0))], wide=True)
    else:
        pending("table_sizes", "Quy mô các bảng MIMIC-IV", r"results/benchmark/table\_sizes.json (lượt A)")
    fun = load(b / "funnel.json")
    if fun:
        table("funnel", "Phễu thu gọn bảng labevents", ["Bước", "Số dòng"], [[esc(k), f(v)] for k, v in fun["steps"].items()],
              align="p{0.62\\columnwidth}r")
    else:
        pending("funnel", "Phễu thu gọn labevents", "lượt C (benchmark)")
    if (b / "scaling.csv").exists():
        import pandas as pd
        s = pd.read_csv(b / "scaling.csv")
        s = s[s["ok"]]
        st = s[s["mode"] == "strong"].groupby("cores")["seconds"].median()
        if len(st):
            t1 = st.iloc[0] * st.index[0]
            table("strong_scaling", "Strong scaling: job đặc trưng P1 trên toàn cohort (trung vị các lần chạy)",
                  ["Core", "Giây", "Speedup", "Hiệu suất"],
                  [[str(n), f(sec, 1), f(t1 / sec, 2), pct(t1 / sec / n, 0)] for n, sec in st.items()])
        ab = s[(s["mode"] == "ablation") & (s["label"] != "no_auto_broadcast")].groupby("label")["seconds"].median()
        if len(ab):
            full = ab.get("full")
            table("ablation", "Ablation các tối ưu của Spark (tắt broadcast = tắt cả ngưỡng tự động lẫn gợi ý trong code)",
                  ["Cấu hình", "Giây", "So với đầy đủ"],
                  [[lab(k), f(v, 1), (vn(f"{v / full - 1:+.0%}").replace("%", "\\%") if full else "--")] for k, v in ab.items()])
        else:
            pending("ablation", "Ablation các tối ưu của Spark", "bash tools/run\\_batch.sh V2 (lượt đo cũ không hợp lệ)")
        wk = s[s["mode"] == "weak"].groupby(["cores", "frac"])["seconds"].median().reset_index()
        if len(wk) and (b / "weak_inputs.json").exists():
            t0 = wk.iloc[0]["seconds"]
            table("weak_scaling", "Weak scaling: dữ liệu đầu vào (Silver + cohort) lấy mẫu theo bệnh nhân tăng cùng số core",
                  ["Core", "Dữ liệu", "Giây", "Hiệu suất weak"],
                  [[str(int(r.cores)), pct(r.frac, 0), f(r.seconds, 1), pct(t0 / r.seconds, 0)] for r in wk.itertuples()])
        else:
            pending("weak_scaling", "Weak scaling", "bash tools/run\\_batch.sh V2 (lượt cũ chỉ lọc cohort nên vẫn quét toàn bộ labevents)")
    else:
        pending("strong_scaling", "Strong scaling", "lượt C (benchmark)")
    if (b / "emr_scaling.csv").exists():
        import pandas as pd
        e = pd.read_csv(b / "emr_scaling.csv")
        e = e[(e["mode"] == "strong") & e["ok"]]
        g = e.groupby("cores")["seconds"].agg(["median", "count"])
        if len(g):
            c0, t0 = g.index[0], g["median"].iloc[0]
            per = int(c0)   # mốc là 1 node; số core mỗi node = số core của mốc
            table("emr_scaling", "Scale-out trên cụm Amazon EMR (YARN, mỗi node m4.large một executor 2 core): job đặc trưng P1, toàn cohort",
                  ["Node", "Core", "Số lần", "Giây", "Speedup", "Hiệu suất"],
                  [[str(int(c) // per), str(int(c)), str(int(r["count"])), f(r["median"] + 1e-9, 1), f(t0 / r["median"], 2),  # +1e-9: 445,15 → 445,2
                    pct(t0 / r["median"] / (c / c0), 0)] for c, r in g.iterrows()])
    else:
        pending("emr_scaling", "Scale-out trên cụm Amazon EMR", "bash deploy/emr/run\\_scaling.sh")
    for png in b.glob("*.png"):
        (REPORT / "figures" / "benchmark").mkdir(parents=True, exist_ok=True)
        shutil.copy2(png, REPORT / "figures" / "benchmark" / png.name)


def v2_tables(src: Path) -> None:
    """Bảng của bản vá sau chấm điểm. Kết quả cũ chưa có các khóa này → khung "Chờ kết quả" thay vì số bịa."""
    R = {t: load(src / t / "results.json") for t in TASKS}
    have = {t: r for t, r in R.items() if r}
    why = "bash tools/run\\_batch.sh V2 trên EC2"

    rows = []
    for t, r in have.items():
        for c in (r.get("shap") or {}).get("contrary_explanations") or []:
            rows.append([t.upper(), code(c["feature"]), f(c["rho_marginal"], 2), f(c.get("rho_family_total_vs_worst"), 2),
                         f(c.get("rho_conditional_on_worst"), 2), f(c.get("rho_shap_vs_worsening"), 2), esc(c["verdict"])])
    if rows:
        table("shap_contrary", "Giải thích các đặc trưng ngược chiều y văn: H1 chia điểm trong họ, H2 tín hiệu xu hướng, H3 chưa rõ",
              ["Bài", "Đặc trưng", "$\\rho$ biên", "$\\rho$ tổng họ", "$\\rho$ cố định xấu nhất", "$\\rho$ xấu đi", "KL"],
              rows, wide=True)
    else:
        pending("shap_contrary", "Giải thích các đặc trưng ngược chiều y văn", why)
    rows = []
    for t, r in have.items():
        m = (r.get("shap") or {}).get("monotone_experiment") or {}
        if m.get("available"):
            d = m["diff_monotone_minus_base"]["pr_auc"]
            rows.append([t.upper(), str(m["n_constrained_columns"]), f(m["base"]["pr_auc"]), f(m["monotone"]["pr_auc"]),
                         vn(f"{d['diff']:+.3f}"), ci_(d["ci95"][0], d["ci95"][1]), "có" if d["significant"] else "không"])
    if rows:
        table("monotone", "Ràng buộc đơn điệu theo y văn: PR-AUC ngoài fold trước và sau",
              ["Bài", "Cột ép", "PR gốc", "PR ràng buộc", "$\\Delta$", "CI 95\\%", "Ý nghĩa"], rows, wide=True)
    else:
        pending("monotone", "Ràng buộc đơn điệu theo y văn", why)

    rows = []
    for t, r in have.items():
        for x in r.get("imputation_dev") or []:
            rows.append([t.upper(), lab(x["strategy"]), str(x["n_features"]), f(x["pr_auc"]), f(x["roc_auc"]),
                         f(x["pr_auc_masked"]), f(x["oe_ratio_masked"], 2)])
    if rows:
        table("imputation", "So sánh cách xử lý dữ liệu thiếu (CV cùng fold; cột phải: che ngẫu nhiên 50\\% thông tin)",
              ["Bài", "Cách", "Số đặc trưng", "PR-AUC", "ROC-AUC", "PR che 50\\%", "O/E che 50\\%"], rows, wide=True)
    else:
        pending("imputation", "So sánh cách xử lý dữ liệu thiếu", why)
    rows = []
    for t, r in have.items():
        rob = r.get("robustness_test") or r.get("robustness_dev") or []
        for sc in ("mnar_xet_nghiem_xau", "top5_shap", "tat_ca_ngau_nhien"):
            g = {round(x["rate"], 2): x for x in rob if x["scenario"] == sc}
            if g:
                rows.append([t.upper(), lab(sc)] + [f(g[k]["pr_auc"]) if k in g else "--" for k in (0.0, 0.5, 1.0)]
                            + [f(g[1.0]["oe_ratio"], 2) if 1.0 in g else "--"])
    if any(r[1] == lab("mnar_xet_nghiem_xau") for r in rows):
        table("missing_mechanisms", "PR-AUC theo cơ chế thiếu: MNAR (che giá trị xấu), top-5 SHAP, MCAR",
              ["Bài", "Kịch bản", "0\\%", "50\\%", "100\\%", "O/E 100\\%"], rows, wide=True)
    else:
        pending("missing_mechanisms", "PR-AUC theo cơ chế thiếu dữ liệu (MNAR, top-5 SHAP)", why)

    rows = []
    for t, r in have.items():
        sm = (r.get("subgroup_tests_test") or r.get("subgroup_tests_dev") or {}).get("summary") or {}
        for k in ("roc", "oe"):
            if k in sm:
                rows.append([t.upper(), esc(sm[k]["label"]), str(sm["n_groups_tested"]), str(sm[k]["raw"]), str(sm[k]["holm"]),
                             str(sm[k]["bh"]), ", ".join(lab(x) for x in sm[k]["significant_after_holm"][:3]) or "không có"])
    if rows:
        table("subgroup_multitest", "Cờ chênh lệch nhóm trước và sau hiệu chỉnh đa so sánh (Holm: FWER; BH: FDR)",
              ["Bài", "Kiểm định", "Nhóm", "Thô", "Holm", "BH", "Còn ý nghĩa sau Holm"], rows, wide=True,
              align="lllrrrp{0.3\\textwidth}")
    else:
        pending("subgroup_multitest", "Cờ chênh lệch nhóm sau hiệu chỉnh đa so sánh", why)

    rows = []
    for t, r in have.items():
        for p_ in r["drift"]["periods"]:
            a = p_.get("drift_attribution")
            if a:
                rows.append([t.upper(), esc(p_["period"]), f(a["full"]), f(a.get("without_unbounded_history")),
                             f(a.get("without_history_and_coding"))])
    if rows:
        table("drift_attribution", "AUC bộ phân loại miền khi bỏ dần đặc trưng nghi do cách ghi dữ liệu",
              ["Bài", "Giai đoạn", "Đủ", "Bỏ tiền sử không giới hạn", "Bỏ thêm mã hành chính + ICD"], rows, wide=True)
    else:
        pending("drift_attribution", "Drift thật hay do cách ghi dữ liệu", why)

    rows = []
    for t, r in have.items():
        cf = r.get("conformal_test") or r.get("conformal_dev")
        cq = {round(c["capacity"], 2): c for c in (r.get("capacity_queue_test") or r.get("capacity_queue_dev") or [])}
        lc = {x["reason"]: x for x in (r.get("confidence_by_reason_test") or r.get("confidence_by_reason_dev") or [])}
        if cf:
            rows.append([t.upper(), pct(cf["coverage_class0"]), pct(cf["coverage_class1"]), pct(cf["share_ambiguous"]),
                         f((lc.get("CONFORMAL_AMBIGUOUS") or {}).get("brier_scaled_ratio"), 2),
                         f((lc.get("LOW_CONFIDENCE") or {}).get("brier_scaled_ratio"), 2),
                         pct((cq.get(0.1) or {}).get("positives_captured_share")), pct((cq.get(0.15) or {}).get("positives_captured_share"))])
    if rows:
        table("conformal_review", "Conformal Mondrian ($\\alpha$ = 0,1) và hàng đợi theo năng lực review",
              ["Bài", "Phủ lớp 0", "Phủ lớp 1", "Tập \\{0,1\\}", "Brier chuẩn hóa conformal", "Brier chuẩn hóa lệch fold",
               "Bắt (10\\% năng lực)", "Bắt (15\\%)"], rows, wide=True)
    else:
        pending("conformal_review", "Conformal và hàng đợi theo năng lực review", why)


# ---------------------------------------------------------------- quan sát dữ liệu (dữ liệu giả, gài sự cố)
PILLAR_VN = {"freshness": "Tươi mới", "volume": "Khối lượng", "schema": "Lược đồ", "distribution": "Phân phối",
             "lineage": "Nguồn gốc", "pipeline": "Pipeline"}


def observability_tables() -> None:
    o = ROOT / "results/observability"
    s = load(o / "incidents_summary.json")
    if not s:
        for n, c in (("obs_scenarios", "Kết quả phát hiện và chẩn đoán theo kịch bản sự cố"),
                     ("obs_methods", "So sánh với phương pháp đối chứng"), ("obs_scale", "Chi phí của bộ giám sát")):
            pending(n, c, r"results/observability/ (tools/observability\_bench.py)")
        return
    ov = s["overall"]
    rows = []
    for r in s["scenarios"]:
        rows.append([esc(r["label"]), PILLAR_VN[r["pillar"]], pct(r["detected"], 0),
                     f(r["mttd_min"], 1) if r["mttd_min"] is not None else "--",
                     pct(r["top1"], 0) if r["top1"] is not None else "--",
                     f(r["mttdiag_s"], 2) if r["mttdiag_s"] is not None else "--",
                     r.get("severity", "--"), pct(r["B0_gates_detected"], 0), pct(r["B1_gates_psi025_detected"], 0)])
    table("obs_scenarios", f"Phát hiện, chẩn đoán và đối chứng theo kịch bản sự cố ({ov['seeds']} lần gài mỗi kịch bản, "
          f"lô {f(ov['rows_per_batch'], 0)} dòng mỗi giờ, dữ liệu giả)",
          ["Sự cố gài vào", "Trụ cột", "Phát hiện", "MTTD (phút)", "Top-1", "MTTDiag (s)", "Mức", "B0", "B1"],
          rows, wide=True, align="lllrrrlrr", group=False,
          note="MTTD tính từ lúc lô lỗi đến (hoặc lúc lô lẽ ra phải đến) tới lúc có cảnh báo; 0,0 nghĩa là bắt ngay khi lô đến "
               "(khoảng 0,07 giây xử lý). MTTDiag tính từ cảnh báo tới "
               "lúc có nguyên nhân gốc, ước tính tác động và biện pháp khắc phục. B0, B1: tỷ lệ phát hiện của hai đối chứng.")
    m = ov["methods"]
    rows = [[esc(v["label"]), pct(v["detected"], 1), f(v["mttd_min"], 1), pct(v["false_alarm_rate"], 1)] for v in m.values()]
    table("obs_methods", f"Đối chứng: tỷ lệ phát hiện trên {ov['n_incidents']} sự cố và tỷ lệ báo động giả trên "
          f"{f(ov['clean_batches'], 0)} lô sạch", ["Phương pháp", "Phát hiện", "MTTD (phút)", "Báo giả / lô"], rows,
          align=r"p{0.36\columnwidth}rrr", group=False,
          note="MTTD tính trên các sự cố mà phương pháp đó phát hiện được; phương pháp bắt thêm sự cố khó (dịch chuyển nhỏ, "
               "lô trễ) nên có MTTD trung bình cao hơn.")
    sp, sk = load(o / "scale_pandas.json"), load(o / "scale_spark.json")
    rows = []
    if sp:
        for r in sp["results"]:
            rows.append(["pandas, 1 tiến trình", f(int(r["rows"]), 0), f(r["profile_s"], 2),
                         f(1000 * (r["evaluate_s"] + r["diagnose_s"] + r["impact_s"]), 0)])
    if sk:
        big = sorted({r["rows"] for r in sk["results"]})[-2:]          # hai cỡ lớn nhất; hình có đủ mọi điểm
        for r in sorted((r for r in sk["results"] if r["rows"] in big), key=lambda x: (x["cores"], x["rows"])):
            rows.append([f"Spark local[{r['cores']}]", f(int(r["rows"]), 0), f(r["seconds"], 1), "--"])
    if rows:
        table("obs_scale", "Chi phí của bộ giám sát theo cỡ lô: lập hồ sơ (một lượt quét); kiểm tra SLO, chẩn đoán và ước tính tác động",
              ["Cấu hình", "Số dòng", "Hồ sơ (s)", "Chẩn đoán (ms)"], rows, align="lrrr", group=False)
    dst = REPORT / "figures" / "observability"
    dst.mkdir(parents=True, exist_ok=True)
    for png in o.glob("*.png"):
        shutil.copy2(png, dst / png.name)


def slide_numbers(src: Path, demo: bool) -> None:
    """Số liệu chốt cho slide (report/slides/build_slides.js đọc file này). Thiếu kết quả thì để null → slide ghi "chờ"."""
    out: dict = {"demo": demo}
    for t in TASKS:
        r = load(src / t / "results.json")
        if not r:
            continue
        ch = r["chosen_model"]
        cv = r["cv"][ch]
        prev = r["dev"]["positives"] / r["dev"]["rows"]
        mc = (r.get("model_comparison") or {})
        comp = {m: {"diff": v["pr_auc"]["diff"], "lo": v["pr_auc"]["ci95"][0], "hi": v["pr_auc"]["ci95"][1],
                    "sig": v["pr_auc"]["significant"]} for m, v in (mc.get("vs") or {}).items()}
        cal = r["calibration"][ch]
        raw, chosen_cal = cal["raw"], cal["comparison"].get(cal["method"], {})
        sh = r["shap"]
        k5 = next((d for d in sh["deletion_curve"] if d["k"] == 5), {})
        fair = r.get("fairness_test") or r.get("fairness_dev") or []
        gap = max(fair, key=lambda x: x["roc_auc_gap"]) if fair else None
        periods = r["drift"]["periods"]
        dom = [p for p in periods if (p.get("domain_classifier") or {}).get("auc")]
        rv, cvd = r["review_dev"], r.get("confidence_validation_dev") or {}
        tm = ((r.get("test") or {}).get("models") or {}).get(ch)
        maint = (r.get("maintenance") or {}).get("rows", [])
        last = periods[-1]["period"] if periods else None
        out[t] = {
            "chosen": ch, "prevalence": prev, "cv_pr": cv["pr_auc_mean"], "cv_pr_sd": cv["pr_auc_sd"], "cv_roc": cv["roc_auc_mean"],
            "lift": cv["pr_auc_mean"] / prev, "reference": mc.get("reference"), "paired": comp,
            "cal_method": cal["method"], "brier_raw": raw.get("brier"), "brier_cal": chosen_cal.get("brier"),
            "ece_raw": raw.get("ece"), "ece_cal": chosen_cal.get("ece"), "slope_raw": raw.get("calibration_slope"),
            "slope_cal": chosen_cal.get("calibration_slope"), "oe_dev": r["dev_metrics"]["oe_ratio"],
            "shap_add": sh["additivity_max_error"], "shap_spearman": sh["fold_stability"]["spearman_mean"],
            "shap_jaccard": sh["fold_stability"]["jaccard_top20_mean"], "deletion_k5": k5.get("ratio_shap_vs_random"),
            "plausible": sum(1 for p in sh.get("plausibility", []) if p.get("verdict") == "đúng chiều"),
            "plausible_n": len(sh.get("plausibility", [])), "top_features": [x["feature"] for x in sh["top_features"][:5]],
            "gap_attr": gap and gap["attribute"], "gap_roc": gap and gap["roc_auc_gap"], "gap_group": gap and gap["worst_roc_group"],
            "worst": r.get("worst_group_dev"),
            "domain_auc_max": max((p["domain_classifier"]["auc"] for p in dom), default=None),
            "oe_by_period": [[p["period"], p["oe_ratio"]] for p in periods],
            "maint_last": [m for m in maint if m["period"] == last],
            "flag_share": rv["flagged_share"], "deaths_captured": rv["deaths_captured_share"],
            "rate_in_queue": rv["death_rate_in_queue"], "rate_not_flagged": rv["death_rate_not_flagged"],
            "brier_lowconf": (cvd.get("low_confidence") or {}).get("brier"), "brier_conf": (cvd.get("confident") or {}).get("brier"),
            "baselines": [{"name": x["baseline"], "coverage": x.get("coverage"), "roc": x.get("roc_auc"), "pr": x.get("pr_auc"),
                           "model_roc": x.get("model_roc_auc_same_subset"), "model_pr": x.get("model_pr_auc_same_subset")}
                          for x in (r.get("baselines_dev") or []) if x.get("model_pr_auc_same_subset") is not None],
            "capacity": {str(round(c["review_share"], 2)): [c["positives_captured_share"], c["positive_rate_in_queue"]]
                         for c in (r.get("capacity_dev") or [])},
            "high_flag_rate": r["thresholds"]["at_high"]["flag_rate"], "high_threshold": r["thresholds"]["medium_high"],
            "test": tm and {"pr": tm["metrics"]["pr_auc"], "pr_ci": tm["ci95"]["pr_auc"], "roc": tm["metrics"]["roc_auc"],
                            "roc_ci": tm["ci95"]["roc_auc"], "brier": tm["metrics"]["brier"], "oe": tm["metrics"].get("oe_ratio")},
        }
        # Lượt V2: conformal, lý do review từng cái, hàng đợi theo năng lực, Holm, ràng buộc đơn điệu (null nếu chưa có)
        cf = r.get("conformal_test") or {}
        capq = {round(c["capacity"], 2): c["positives_captured_share"] for c in (r.get("capacity_queue_test") or [])}
        sgs = (r.get("subgroup_tests_test") or {}).get("summary") or {}
        mono = (sh.get("monotone_experiment") or {})
        md = ((mono.get("diff_monotone_minus_base") or {}).get("pr_auc") or {})
        out[t].update({
            "conformal": cf and {"cov0": cf.get("coverage_class0"), "cov1": cf.get("coverage_class1"),
                                 "ambiguous": cf.get("share_ambiguous")},
            "reasons_working": [x["reason"] for x in (r.get("confidence_by_reason_test") or []) if x.get("works")],
            "reasons_not_working": [x["reason"] for x in (r.get("confidence_by_reason_test") or []) if x.get("works") is False],
            "capq_10": capq.get(0.1), "capq_20": capq.get(0.2),
            "holm": sgs and {"raw": sum((sgs.get(k) or {}).get("raw", 0) for k in ("roc", "oe")),
                             "holm": sum((sgs.get(k) or {}).get("holm", 0) for k in ("roc", "oe"))},
            "monotone": md and {"diff": md.get("diff"), "ci": md.get("ci95"), "sig": md.get("significant")},
        })
    b = ROOT / "results/benchmark"
    # 9 cấu hình mô hình trên validation P1 (Dataset v1.1) từ results/models/*.csv
    models = []
    for name in ("logistic", "xgboost_v1_1", "lightgbm_v1_1"):
        f = ROOT / "results/models" / f"{name}.csv"
        if f.exists():
            for r in csv.DictReader(f.open(encoding="utf-8")):
                if r["data_version"] == "v1_1":
                    models.append({"model": r["model"], "case": r["case_id"], "pr": float(r["pr_auc"]), "roc": float(r["roc_auc"]),
                                   "f1": float(r["f1"]), "brier": float(r["brier"])})
    out["models"] = sorted(models, key=lambda m: -m["pr"])
    if (b / "scaling.csv").exists():
        import pandas as pd
        s = pd.read_csv(b / "scaling.csv")
        st = s[(s["mode"] == "strong") & s["ok"]].groupby("cores")["seconds"].median()
        out["strong"] = {int(k): float(v) for k, v in st.items()}
        ab = s[(s["mode"] == "ablation") & s["ok"]].groupby("label")["seconds"].median()
        out["ablation"] = {k: float(v) for k, v in ab.items() if k != "no_auto_broadcast"}
        wk = s[(s["mode"] == "weak") & s["ok"]].groupby("cores")["seconds"].median()
        out["weak"] = {int(k): float(v) for k, v in wk.items()}
    if (b / "emr_scaling.csv").exists():
        import pandas as pd
        e = pd.read_csv(b / "emr_scaling.csv")
        em = e[(e["mode"] == "strong") & e["ok"]].groupby("cores")["seconds"].median()
        out["emr"] = {int(k): float(v) for k, v in em.items()}
    out["funnel"] = (load(b / "funnel.json") or {}).get("steps")
    out["pandas"] = load(b / "pandas_full_load.json")
    (GEN / "slide_numbers.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")


def main() -> None:
    global DEMO_NOTE
    ap = argparse.ArgumentParser()
    ap.add_argument("--demo", action="store_true", help="dùng kết quả demo (dữ liệu giả) để thử bố cục")
    a = ap.parse_args()
    GEN.mkdir(parents=True, exist_ok=True)
    data_tables()        # số liệu đã kiểm chứng trên dữ liệu thật (results/data)
    feature_dictionary()
    model_table()
    bench_tables()
    observability_tables()
    if a.demo:
        DEMO_NOTE = r" \textcolor{red}{[DỮ LIỆU GIẢ --- chỉ để thử bố cục]}"
    trust_tables(ROOT / ("artifacts/demo_results" if a.demo else "results/trust"))
    v2_tables(ROOT / ("artifacts/demo_results" if a.demo else "results/trust"))
    slide_numbers(ROOT / ("artifacts/demo_results" if a.demo else "results/trust"), a.demo)
    print(f"Đã ghi {len(list(GEN.glob('*.tex')))} bảng vào {GEN.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
