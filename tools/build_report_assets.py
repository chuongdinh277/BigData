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
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / "report"
GEN = REPORT / "generated"
TASKS = {"p1": "P1 · Tử vong trong viện", "p2": "P2 · Tái nhập viện 30 ngày", "p3": "P3 · Tử vong 90 ngày"}
DEMO_NOTE = ""


LABELS = {
    "gioi_tinh": "Giới tính", "nhom_tuoi": "Nhóm tuổi", "giai_doan": "Giai đoạn", "chung_toc": "Chủng tộc",
    "bao_hiem": "Bảo hiểm", "bao_hiem_x_icu": "Bảo hiểm $\\times$ ICU", "gioi_x_tuoi": "Giới $\\times$ tuổi",
    "loai_nhap_vien": "Loại nhập viện", "phien_ban_icd": "Phiên bản ICD", "muc_thieu_du_lieu": "Mức thiếu dữ liệu",
    "suy_tim_chinh": "Suy tim chính/phụ", "co_ntprobnp": "Có đo NT-proBNP", "noi_xuat_vien": "Nơi xuất viện",
    "icu_24h": "Nằm ICU 24 giờ đầu", "icu_trong_dot": "Nằm ICU trong lượt",
    "mnar_xet_nghiem_xau": "Che giá trị xấu (MNAR)", "tat_ca_ngau_nhien": "Che ngẫu nhiên mọi nhóm",
    "top5_shap": "Top-5 SHAP", "xet_nghiem_co_ban": "Xét nghiệm cơ bản", "xet_nghiem_dac_hieu": "Xét nghiệm đặc hiệu",
    "sinh_hieu_icu": "Sinh hiệu ICU", "omr_ngoai_tru": "Đo lường ngoại trú", "tien_su": "Tiền sử",
    "median_co": "Trung vị + cờ thiếu", "median_khong_co": "Trung vị, không cờ", "nan_goc": "Giữ NaN", "mice": "MICE",
    "full": "Đầy đủ", "no_aqe": "Tắt AQE", "no_broadcast": "Tắt broadcast", "no_aqe_no_broadcast": "Tắt AQE và broadcast",
    "static": "Giữ nguyên", "recalibrate": "Hiệu chỉnh lại", "retrain": "Huấn luyện lại",
    "none": "Không", "platt": "Platt", "isotonic": "Isotonic",
}


GROUP_VN = {"UNKNOWN": "không ghi nhận", "HISPANIC": "Mỹ Latinh", "Other × Không ICU": "Khác × không ICU",
            "ASIAN": "Châu Á", "BLACK": "Da đen", "WHITE": "Da trắng", "OTHER": "khác"}


def esc(s) -> str:
    import re
    s = str(s)
    if s == "LogisticRegression":
        s = "Hồi quy logistic"
    if s.startswith("Dummy"):
        s = "Tỷ lệ nền"
    for a, b in (("\\", r"\textbackslash{}"), ("&", r"\&"), ("%", r"\%"), ("_", r"\_"), ("#", r"\#"),
                 ("$", r"\$"), ("×", r"$\times$"), ("≥", r"$\geq$"), ("≤", r"$\leq$"), ("→", r"$\rightarrow$"),
                 ("−", "$-$"), ("<", r"$<$"), (">", r"$>$"), ("≠", r"$\neq$")):
        s = s.replace(a, b)
    s = re.sub(r"(\d) ?- ?(\d)", r"\1--\2", s)
    s = re.sub(r"\bICD(9|10)\b", r"ICD-\1", s)
    return s


def unquote(t):
    """Giá trị gốc của máy xét nghiệm viết bằng phông máy chữ thay vì đặt trong ngoặc kép; số thập phân dùng dấu phẩy."""
    t = re.sub(r'"\$([<>])\$([0-9.]+)"', lambda m: "\\texttt{%s%s}" % (m.group(1), m.group(2)), t)
    return re.sub(r"(\d)\.(\d)\\%", r"\1,\2\\%", t)

def lab(s) -> str:
    """Nhãn hiển thị cho mã nội bộ; mã chưa có nhãn thì in bằng font máy."""
    s = str(s)
    if s in LABELS:
        return LABELS[s]
    if " = " in s:
        a, b = s.split(" = ", 1)
        return f"{lab(a)}: {esc(GROUP_VN.get(b, b))}"
    return code(s) if "_" in s else esc(s)


def code(s) -> str:
    """Tên cột, tên biến: font máy, cho phép xuống dòng sau dấu gạch dưới."""
    return r"\texttt{" + esc(s) + "}"


def copy_figure(src: Path, dst: Path) -> None:
    """Chép hình vào báo cáo: bỏ kênh trong suốt và rút bảng màu để LaTeX nhúng nhanh (Overleaf giới hạn 10 giây)."""
    from PIL import Image
    img = Image.open(src).convert("RGBA")
    flat = Image.new("RGBA", img.size, "white")
    flat.alpha_composite(img)
    flat.convert("RGB").convert("P", palette=Image.Palette.ADAPTIVE, colors=128).save(dst, optimize=True)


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


def two(v: str, ci: str) -> str:
    """Giá trị và CI 95% trong cùng ô, CI ở dòng dưới, chữ nhỏ hơn."""
    return r"\makecell[r]{" + v + r" \\ {\scriptsize " + ci + "}}"


def ci_(lo, hi, d=3) -> str:
    """Khoảng tin cậy; dấu chấm phẩy vì dấu phẩy đã là dấu thập phân."""
    return f"[{f(lo, d)}; {f(hi, d)}]"


def cell(v) -> str:
    """Số ca: ô dưới 10 ca được che theo DUA của PhysioNet."""
    return "$<$10" if v is None or v < 10 else f(v)


def pct(v, d=1) -> str:
    return "--" if v is None or (isinstance(v, float) and math.isnan(v)) else vn(f"{100 * float(v):.{d}f}") + "\\%"


def table(name: str, caption: str, head: list[str], rows: list[list[str]], wide: bool = False, align: str | None = None,
          note: str = "", group: bool = True) -> None:
    """Bảng kiểu IEEE: chú thích trên, booktabs, tiêu đề cột số căn giữa, số căn phải.

    group=True: cột đầu lặp lại (P1, P1, …) chỉ in ở dòng đầu mỗi nhóm, các nhóm cách nhau một khoảng nhỏ.
    wide=True: bảng hai cột trải đều đúng bề rộng trang.
    """
    import re
    env = "table"
    align = align.replace(r"\textwidth", r"\columnwidth") if align else align
    def numeric(cell: str) -> bool:
        t = re.sub(r"\\textbf\{|\\multicolumn\{1\}\{c\}\{|\\%|\$\\pm\$|\$\\times\$|\$-\$|[{}]", "", cell).strip()
        return t in ("--", "") or bool(re.fullmatch(r"\[?[+\-]?[\d.,]+%?(\s*[±]?\s*\[?[+\-]?[\d.,]+%?[;]?\s*[+\-]?[\d.,]*\]?)*×?",
                                                     t.replace(" ", "")))
    if align is None:
        align = "".join("r" if i and sum(numeric(r[i]) for r in rows) >= 0.7 * len(rows) else "l"
                        for i in range(len(head)))
    kinds = re.sub(r"\{[^{}]*\}", "", align)
    align = align.replace("p{", r">{\raggedright\arraybackslash}p{")
    hdr = [(r"\multicolumn{1}{c}{" + h + "}") if i < len(kinds) and kinds[i] in "rc" else h for i, h in enumerate(head)]
    group = group and len(head) > 2 and len({r[0] for r in rows}) < len(rows)
    lines, prev = [], None
    for r in rows:
        r = list(r)
        if group and prev is not None:
            if r[0] == prev:
                r[0] = ""
            else:
                lines.append(r"\addlinespace[3pt]")
                prev = r[0]
        else:
            prev = r[0]
        lines.append(" & ".join(r) + r" \\")
    body = "\n".join(lines)
    cap = caption + (DEMO_NOTE if DEMO_NOTE else "")
    note_tex = f"\n\\par\\vspace{{2pt}}{{\\footnotesize {note}}}" if note else ""
    tab_open = f"\\begin{{adjustbox}}{{max width=\\columnwidth}}\n\\begin{{tabular}}{{{align}}}"
    tab_close = "\\end{tabular}\n\\end{adjustbox}"
    tex = (f"\\begin{{{env}}}[!tp]\n\\centering\\footnotesize\n\\caption{{{cap}}}\\label{{tab:{name}}}\n"
           f"{tab_open}\n\\toprule\n{' & '.join(hdr)} \\\\\n\\midrule\n{body}\n\\bottomrule\n{tab_close}{note_tex}\n\\end{{{env}}}\n")
    (GEN / f"{name}.tex").write_text(tex, encoding="utf-8")


def pending(name: str, caption: str, why: str) -> None:
    (GEN / f"{name}.tex").write_text(
        f"\\begin{{table}}[!tp]\\centering\\footnotesize\\caption{{{caption}}}\\label{{tab:{name}}}\n"
        f"\\fbox{{\\parbox{{0.92\\columnwidth}}{{\\centering Chờ kết quả: {why}}}}}\n\\end{{table}}\n", encoding="utf-8")


def load(p: Path):
    return json.loads(p.read_text(encoding="utf-8").replace("NaN", "null")) if p.exists() else None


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
          [[unquote(esc(i["issue"])), f(i["affected"]), f(i["of"]), pct(i["share"]) if i["share"] is not None else "--"]
           for i in v["data_issues_fixed_in_v1_1"]], align="p{0.46\\columnwidth}rrr")
    table("year_groups", "Số lượt và tỷ lệ tử vong trong viện theo giai đoạn trên toàn cohort P1",
          ["Giai đoạn", "Lượt", "Ca dương", "Tỷ lệ"],
          [[esc(r["group"]), f(r["n"]), f(r["positives"]), pct(r["rate"], 2)] for r in v["by_year_group_p1"]])
    s = v["split_p1"]
    table("split_p1", "Chia tập P1 theo bệnh nhân (tỷ lệ 70/15/15, seed 42, khoá sha256)",
          ["Tập", "Bệnh nhân", "Lượt", "Ca dương"],
          [[{"train": "Huấn luyện", "validation": "Kiểm định", "test": "Kiểm tra"}[k], f(s[k]["patients"]), f(s[k]["rows"]),
            f(s[k]["positives"])] for k in ("train", "validation", "test")])
    miss = {k: x for k, x in v["missing_rate_p1"].items() if isinstance(x, (int, float))}
    table("missing_p1", "Tỷ lệ thiếu của các đặc trưng P1 (Dataset v1, trước sửa giá trị bị chặn)",
          ["Đặc trưng", "Tỷ lệ thiếu"], [[code(k), pct(x)] for k, x in sorted(miss.items(), key=lambda t: -t[1])])


def feature_dictionary() -> None:
    """Từ điển 20 xét nghiệm + 7 sinh hiệu (từ cấu hình, không phải dữ liệu bệnh nhân)."""
    import yaml
    cfg = yaml.safe_load((ROOT / "configs/feature_items.yaml").read_text(encoding="utf-8"))
    rng = lambda v: f"{vn(str(v['valid_range'][0]))}--{vn(str(v['valid_range'][1]))}"  # noqa: E731
    rows = [[code(k), "Xét nghiệm", esc(v.get("unit_hint") or "--"), rng(v)] for k, v in cfg["labs"].items()]
    rows += [[code(k), "Sinh hiệu ICU", esc(v.get("output_unit") or v.get("unit_hint") or "--"), rng(v)]
             for k, v in cfg["vitals"].items()]
    table("feature_dictionary", "Xét nghiệm và sinh hiệu ICU dùng làm đặc trưng, kèm khoảng giá trị sinh lý hợp lệ",
          ["Biến", "Nguồn", "Đơn vị", "Khoảng hợp lệ"], rows, align="lllr", group=False,
          note="Mỗi xét nghiệm tạo năm cột: giá trị đầu, nhỏ nhất, lớn nhất, cuối và cờ thiếu. Giá trị ngoài khoảng hợp lệ bị loại.")


def cfg_name(case: str) -> str:
    """S1_xgb_optuna → Optuna; S1_lgbm_weighted → Trọng số lớp; S0_lr_default → Mặc định."""
    if "optuna" in case:
        return "Optuna"
    if "weighted" in case or "balanced" in case:
        return "Trọng số lớp"
    return "Mặc định"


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
    table("model_comparison", f"Chín cấu hình mô hình trên tập kiểm định P1 (Dataset {ver.replace('_', '.')}, trước khi mở tập test)",
          ["Mô hình", "Cấu hình", "PR-AUC", "ROC-AUC", "F1", "Brier"],
          [[esc(r["model"]), cfg_name(r["case_id"]), f(r["pr_auc"], 3), f(r["roc_auc"], 3), f(r["f1"], 3), f(r["brier"], 4)]
           for r in rows], group=False)


def trust_tables(src: Path) -> None:
    R = {t: load(src / t / "results.json") for t in TASKS}
    have = {t: r for t, r in R.items() if r}
    if not have:
        names = {"cv": "CV 5 fold theo bệnh nhân", "paired": "Bootstrap ghép cặp", "baselines": "Mốc sàn và thang điểm lâm sàng",
                 "calibration": "Chọn phương pháp hiệu chuẩn", "thresholds": "Ngưỡng mức nguy cơ", "shap_checks": "Kiểm chứng SHAP",
                 "shap_top_p1": "Đặc trưng SHAP lớn nhất (P1)", "shap_top_p2": "Đặc trưng SHAP lớn nhất (P2)",
                 "shap_top_p3": "Đặc trưng SHAP lớn nhất (P3)", "robustness": "Che ngẫu nhiên thông tin",
                 "sensitivity": "Phân tích độ nhạy", "subgroup_gaps": "Chênh lệch giữa nhóm",
                 "worst_group": "Nhóm hiệu chuẩn kém nhất", "subgroup_p1": "Hiệu năng P1 theo nhóm", "drift": "Drift theo lô",
                 "drift_features": "Đặc trưng trôi nhiều nhất", "maintenance": "Ba chiến lược bảo trì", "review": "Hàng đợi review",
                 "capacity": "Ngưỡng theo năng lực xem"}
        for n, c in names.items():
            pending(n, c, r"results/trust/<task>/results.json (lượt B, đã chạy trên EC2)")
        pending("test", "Kết quả trên tập test", "lượt D (mở test một lần sau buổi họp chốt mô hình)")
        return
    rows = []
    for t, r in have.items():
        prev = r["dev"]["positives"] / r["dev"]["rows"]
        for m, c in sorted(r["cv"].items(), key=lambda kv: -kv[1]["pr_auc_mean"]):
            mark = r"\textbf{" + esc(m) + "}" if m == r["chosen_model"] else esc(m)
            rows.append([t.upper(), mark, f"{f(c['pr_auc_mean'])} $\\pm$ {f(c['pr_auc_sd'])}",
                         vn(f"{c['pr_auc_mean'] / prev:.1f}") + "$\\times$", f"{f(c['roc_auc_mean'])} $\\pm$ {f(c['roc_auc_sd'])}",
                         f(c["brier_mean"], 4)])
    table("cv", "Kiểm định chéo 5 fold theo bệnh nhân trên tập phát triển (mô hình được chọn in đậm)",
          ["Bài", "Mô hình", "PR-AUC", "Lift", "ROC-AUC", "Brier"], rows)
    rows = []
    for t, r in have.items():
        mc = r.get("model_comparison") or {}
        for m, v in (mc.get("vs") or {}).items():
            d = v["pr_auc"]
            rows.append([t.upper(), esc(mc["reference"]), esc(m), vn(f"{d['diff']:+.4f}"),
                         "[" + vn(f"{d['ci95'][0]:+.4f}") + "; " + vn(f"{d['ci95'][1]:+.4f}") + "]", "có" if d["significant"] else "không"])
    table("paired", "Bootstrap ghép cặp theo bệnh nhân: $\\Delta$PR-AUC giữa mô hình có PR-AUC kiểm định chéo cao nhất và mô hình so sánh",
          ["Bài", "Tốt nhất", "So với", "$\\Delta$PR-AUC", "CI 95\\%", "Ý nghĩa"], rows)
    rows = []
    for t, r in have.items():
        for b in r.get("baselines_dev") or []:
            rows.append([t.upper(), esc(b["baseline"]), pct(b.get("coverage")), f(b.get("roc_auc")), f(b.get("pr_auc")),
                         f(b.get("model_roc_auc_same_subset")), f(b.get("model_pr_auc_same_subset"))])
    table("baselines", "Thang điểm lâm sàng và mốc tỷ lệ nền so với mô hình trên cùng tập con (tập phát triển, dự đoán ngoài fold)",
          ["Bài", "Mốc", "Phủ", "ROC", "PR", "ROC MH", "PR MH"], rows, align=r"lp{0.34\columnwidth}rrrrr",
          note="ROC MH, PR MH: mô hình đề xuất trên cùng tập con bệnh nhân mà thang điểm tính được.")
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
    table("thresholds", "Ngưỡng mức nguy cơ trên xác suất đã hiệu chuẩn (tập phát triển, ngoài fold)",
          ["Bài", "Mức", "Ngưỡng", "\\% cảnh báo", "Độ nhạy", "PPV", "NNE"], rows)
    rows = []
    for t, r in have.items():
        s = r["shap"]
        k5 = next((d for d in s["deletion_curve"] if d["k"] == 5), {})
        ok = sum(1 for p in s.get("plausibility", []) if p.get("verdict") == "đúng chiều")
        rows.append([t.upper(), vn(f"{s['additivity_max_error']:.1e}"), f(s["fold_stability"]["spearman_mean"], 2),
                     f(s["fold_stability"]["jaccard_top20_mean"], 2), f(k5.get("ratio_shap_vs_random"), 1),
                     f"{ok}/{len(s.get('plausibility', []))}"])
    table("shap_checks", "Kiểm chứng giải thích TreeSHAP: tính cộng, độ ổn định giữa 5 fold, độ trung thực và chiều tác động",
          ["Bài", "Sai số cộng", "Spearman", "Jaccard top-20", "Che top-5", "Đúng chiều"], rows,
          note="Che top-5: tỷ số thay đổi logit khi che 5 đặc trưng SHAP lớn nhất so với che 5 đặc trưng ngẫu nhiên.")
    for t, r in have.items():
        top = r["shap"]["top_features"][:12]
        table(f"shap_top_{t}", f"12 đặc trưng có mean |SHAP| lớn nhất ({t.upper()}, tập phát triển)", ["Đặc trưng", "mean |SHAP|"],
              [[code(x["feature"]), f(x["mean_abs_shap"], 4)] for x in top])
    rows = []
    for t, r in have.items():
        for x in r["robustness_dev"]:
            if abs(x["rate"] - 0.5) < 1e-9:
                rows.append([t.upper(), lab(x["scenario"]), f(x["pr_auc"]), vn(f"{x['pr_auc_drop_pct']:.1f}") + "\\%", f(x["oe_ratio"], 2)])
    table("robustness", "Che ngẫu nhiên 50\\% thông tin theo nhóm (dev, ngoài fold)", ["Bài", "Nhóm bị che", "PR-AUC", "Giảm", "O/E"], rows)
    rows = []
    for t, r in have.items():
        for x in r.get("sensitivity") or []:
            if x.get("pr_auc") is None:
                alt = ROOT / "results" / "trust" / f"{t}_{x['code'].lower()}" / "results.json"
                if not alt.exists():
                    continue
                base = json.loads(alt.read_text(encoding="utf-8"))["sensitivity"][0]
                x = {**base, "code": x["code"], "question": x["question"]}
            rows.append([t.upper(), esc(x["code"]), esc(x["question"]), f(x.get("n")),
                         f(x.get("roc_auc")), f(x.get("pr_auc")), f(x.get("oe_ratio"), 2)])
    table("sensitivity", "Phân tích độ nhạy theo giới hạn của dữ liệu (C0 là mốc; C4 và C6 cần Gold riêng nên chỉ làm cho P1)",
          ["Bài", "Mã", "Kịch bản", "n", "ROC", "PR", "O/E"], rows, align=r"llp{0.36\columnwidth}rrrr")
    rows = []
    for t, r in have.items():
        for x in r.get("fairness_test") or r.get("fairness_dev") or []:
            rows.append([t.upper(), lab(x["attribute"]), str(x["n_groups"]), f(x["roc_auc_gap"]), pct(x["recall_gap"]),
                         f(x["oe_ratio_min"], 2) + "--" + f(x["oe_ratio_max"], 2)])
    table("subgroup_gaps", "Chênh lệch lớn nhất giữa các nhóm trong từng trục bệnh nhân (tập test)",
          ["Bài", "Trục", "Số nhóm", "$\\Delta$ROC", "$\\Delta$Độ nhạy", "Khoảng O/E"], rows,
          note="$\\Delta$: giá trị lớn nhất trừ nhỏ nhất giữa các nhóm của trục; chưa hiệu chỉnh đa so sánh (xem Bảng~\\ref{tab:subgroup_multitest}).")
    rows = []
    for t, r in have.items():
        w = r.get("worst_group_dev")
        if w:
            b, a = w["before"], w["after_group_recalibration"]
            rows.append([t.upper(), lab(w["attribute"]) + ": " + esc(GROUP_VN.get(w["group"], w["group"])), f(w["n"]),
                         f(b["oe_ratio"], 2) + " $\\rightarrow$ " + f(a["oe_ratio"], 2),
                         f(b["ece"], 3) + " $\\rightarrow$ " + f(a["ece"], 3)])
    if rows:
        table("worst_group", "Nhóm hiệu chuẩn kém nhất của mỗi bài: trước và sau hiệu chuẩn lại theo nhóm (cross-fit)",
              ["Bài", "Nhóm", "n", "O/E", "ECE"], rows, align=r"lp{0.36\columnwidth}rrr")
    r1 = have.get("p1")
    if r1:
        sg = r1.get("subgroup_test") or r1.get("subgroup_dev") or []
        rows = []
        for x in sg:
            ci = x.get("roc_auc_ci")
            roc = f"{f(x.get('roc_auc'))} {ci_(ci[0], ci[1])}" if ci else f(x.get("roc_auc"))
            rows.append([lab(x["attribute"]), esc(x["group"]), cell(x["n"]), cell(x.get("n_pos")),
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
    rows = []
    for t, r in have.items():
        for p in r["drift"]["periods"]:
            dc = (p.get("domain_classifier") or {}).get("auc")
            rows.append([t.upper(), esc(p["period"]), f(p["n"]), pct(p["positive_rate"]), f(p["oe_ratio"], 2),
                         str(p.get("n_features_over_null", "--")), f(dc) if dc else "--", f(p["score_psi"])])
    table("drift", "Drift theo lô thời gian trên tập phát triển (tham chiếu 2008--2010, mô hình chính)",
          ["Bài", "Giai đoạn", "n", "Dương", "O/E", "\\#PSI", "AUC miền", "PSI điểm"], rows,
          note="\\#PSI: số đặc trưng có PSI vượt ngưỡng null theo cỡ lô; AUC miền: bộ phân loại phân biệt lô với lô tham chiếu.")
    rows = []
    for t, r in have.items():
        m = r.get("maintenance") or {}
        first = min((x["period"] for x in m.get("rows", [])), default=None)
        for x in m.get("rows", []):
            if x["period"] == first:
                continue
            rows.append([t.upper(), esc(x["period"]), lab(x["strategy"]), f(x["pr_auc"]), f(x["roc_auc"]), f(x["oe_ratio"], 2), f(x["ece"], 3)])
    table("maintenance", "Drift mô hình và ba chiến lược bảo trì (huấn luyện trên 2008--2013, đánh giá các lô sau)",
          ["Bài", "Giai đoạn", "Chiến lược", "PR-AUC", "ROC-AUC", "O/E", "ECE"], rows,
          note="Lô 2014--2016 không hiển thị vì ba chiến lược cho cùng kết quả ở lô đầu tiên sau huấn luyện.")
    rows = []
    for t, r in have.items():
        rv, cv = r["review_dev"], r.get("confidence_validation_dev") or {}
        lc, cf = cv.get("low_confidence", {}), cv.get("confident", {})
        rows.append([t.upper(), pct(rv["flagged_share"]), pct(rv["deaths_captured_share"]),
                     pct(rv["death_rate_in_queue"]) + " / " + pct(rv["death_rate_not_flagged"]),
                     f(lc.get("brier"), 4) + " / " + f(cf.get("brier"), 4)])
    table("review", "Hàng đợi xem xét thủ công theo bảy lý do gắn cờ (tập phát triển, ngoài fold)",
          ["Bài", "Gắn cờ", "Ca dương", "Tỷ lệ dương", "Brier"], rows,
          note="Ca dương: tỷ lệ ca dương nằm trong hàng đợi. Tỷ lệ dương và Brier: trong hàng đợi / ngoài hàng đợi.")
    rows = []
    for t, r in have.items():
        cap = {round(c["review_share"], 2): c for c in r.get("capacity_dev") or []}
        th = r["thresholds"]["at_high"]
        row = [t.upper(), pct(th["flag_rate"], 0), pct(th["recall"], 0)]
        for k in (0.1, 0.2):
            c = cap.get(k)
            row += [(pct(c["positives_captured_share"], 0) + " / " + pct(c["positive_rate_in_queue"], 0)) if c else "--"]
        rows.append(row)
    table("capacity", "Ngưỡng tối đa F1 so với ngưỡng theo năng lực xem (tập phát triển, ngoài fold)",
          ["Bài", "Cảnh báo (F1)", "Độ nhạy (F1)", "Xem 10\\%", "Xem 20\\%"], rows,
          note="Cột Xem $x$\\%: tỷ lệ ca dương nằm trong $x$\\% ca nguy cơ cao nhất / PPV của nhóm này.")
    rows = []
    for t, r in have.items():
        te = r.get("test")
        if not te:
            continue
        for m, v in te["models"].items():
            mm, ci = v["metrics"], v["ci95"]
            name = r"\textbf{" + esc(m) + "}" if m == r["chosen_model"] else esc(m)
            rows.append([t.upper(), name, two(f(mm['pr_auc']), ci_(ci['pr_auc'][0], ci['pr_auc'][1])),
                         two(f(mm['roc_auc']), ci_(ci['roc_auc'][0], ci['roc_auc'][1])), f(mm["f1"]), f(mm["brier"], 4),
                         f(mm.get("oe_ratio"), 2)])
    if rows:
        table("test", "Kết quả trên tập test, mở một lần sau khi chốt mô hình (dòng dưới: CI 95\\% bootstrap theo bệnh nhân)",
              ["Bài", "Mô hình", "PR-AUC", "ROC-AUC", "F1", "Brier", "O/E"], rows, align="llrrrrr")
    else:
        pending("test", "Kết quả trên tập test", "lượt D (mở test một lần sau buổi họp chốt mô hình)")
    for t in have:
        fig_src, fig_dst = src / t / "figures", REPORT / "figures" / t
        if fig_src.exists():
            fig_dst.mkdir(parents=True, exist_ok=True)
            for png in fig_src.glob("*.png"):
                copy_figure(png, fig_dst / png.name)


def bench_tables() -> None:
    b = ROOT / "results/benchmark"
    sizes = load(b / "table_sizes.json")
    if sizes:
        gb = lambda x: vn(f"{x / 1e9:.2f}") if x else "--"  # noqa: E731
        table("table_sizes", "Quy mô các bảng MIMIC-IV v3.1 dùng trong pipeline",
              ["Bảng", "Mô-đun", "Số dòng", "Bronze", "Silver"],
              [[code(r["table"]), code(r["module"]), f(r["rows"]), gb(r.get("bronze_gz_bytes")), gb(r.get("silver_parquet_bytes"))]
               for r in sorted(sizes, key=lambda r: -(r["rows"] or 0))],
              note="Bronze: csv.gz gốc; Silver: Parquet; đơn vị GB.")
    else:
        pending("table_sizes", "Quy mô các bảng MIMIC-IV", r"results/benchmark/table\_sizes.json (lượt A)")
    fun = load(b / "funnel.json")
    if fun:
        table("funnel", "Phễu thu gọn bảng \\texttt{labevents} cho job đặc trưng P1", ["Bước", "Số dòng"], [[esc(k), f(v)] for k, v in fun["steps"].items()],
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
            table("strong_scaling", "Strong scaling của job tạo đặc trưng P1 trên toàn cohort (EC2, trung vị ba lần chạy)",
                  ["Số lõi", "Giây", "Speedup", "Hiệu suất"],
                  [[str(n), f(sec, 1), f(t1 / sec, 2), pct(t1 / sec / n, 0)] for n, sec in st.items()])
        ab = s[(s["mode"] == "ablation") & (s["label"] != "no_auto_broadcast")].groupby("label")["seconds"].median()
        if len(ab):
            full = ab.get("full")
            table("ablation", "Ablation các tối ưu Spark trên 8 lõi (tắt broadcast gồm cả ngưỡng tự động và gợi ý trong mã)",
                  ["Cấu hình", "Giây", "So với đầy đủ"],
                  [[lab(k), f(v, 1), ("mốc" if v == full else vn(f"{v / full - 1:+.0%}").replace("%", "\\%") if full else "--")] for k, v in ab.items()])
        else:
            pending("ablation", "Ablation các tối ưu của Spark", "bash tools/run\\_batch.sh V2 (lượt đo cũ không hợp lệ)")
        wk = s[s["mode"] == "weak"].groupby(["cores", "frac"])["seconds"].median().reset_index()
        if len(wk) and (b / "weak_inputs.json").exists():
            t0 = wk.iloc[0]["seconds"]
            table("weak_scaling", "Weak scaling: lượng dữ liệu, lấy mẫu theo bệnh nhân, tăng tỷ lệ với số lõi",
                  ["Số lõi", "Dữ liệu", "Giây", "Hiệu suất"],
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
            per = int(c0)
            table("emr_scaling", "Mở rộng ra cụm Amazon EMR (YARN, mỗi node m4.large chạy một executor 2 lõi): job tạo đặc trưng P1 trên toàn cohort",
                  ["Node", "Số lõi", "Số lần", "Giây", "Speedup", "Hiệu suất"],
                  [[str(int(c) // per), str(int(c)), str(int(r["count"])), f(r["median"] + 1e-9, 1), f(t0 / r["median"], 2),
                    pct(t0 / r["median"] / (c / c0), 0)] for c, r in g.iterrows()])
    else:
        pending("emr_scaling", "Scale-out trên cụm Amazon EMR", "bash deploy/emr/run\\_scaling.sh")
    for png in b.glob("*.png"):
        (REPORT / "figures" / "benchmark").mkdir(parents=True, exist_ok=True)
        copy_figure(png, REPORT / "figures" / "benchmark" / png.name)


def risk_level_test(src: Path) -> None:
    """Phân bố ba mức nguy cơ trên tập test khoá và tỷ lệ biến cố thật trong từng mức, kèm ma trận nhầm lẫn ở ngưỡng MEDIUM."""
    rows, cm = [], []
    for t in TASKS:
        r = load(src / t / "results.json")
        if not r:
            continue
        T = r["test"]
        n = T["rows"]
        for lv in ("LOW", "MEDIUM", "HIGH"):
            k = T["risk_levels"].get(lv, 0)
            rows.append([t.upper(), lv, cell(k), pct(k / n), pct(T["risk_level_mortality"].get(lv))])
        m = T["at_medium"]
        cm.append([t.upper(), *(cell(int(m[c])) for c in ("tp", "fp", "fn", "tn")),
                   pct(m["recall"]), pct(m["specificity"]), pct(m["npv"])])
    if rows:
        table("risk_levels_test", "Phân bố mức nguy cơ trên tập test và tỷ lệ biến cố quan sát trong từng mức",
              ["Bài", "Mức", "Số ca", "Tỷ lệ ca", "Tỷ lệ biến cố"], rows,
              note="Ngưỡng cố định từ tập phát triển (Bảng~\\ref{tab:thresholds}); tập test chỉ được chấm một lần.")
        table("confusion_test", "Ma trận nhầm lẫn trên tập test tại ngưỡng MEDIUM (độ nhạy mục tiêu 80\\%)",
              ["Bài", "TP", "FP", "FN", "TN", "Độ nhạy", "Độ đặc hiệu", "NPV"], cm, group=False)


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
        table("shap_contrary", "Các đặc trưng có chiều tác động ngược y văn: H1 chia điểm trong họ cột, H2 tín hiệu xu hướng, H3 chưa giải thích được",
              ["Bài", "Đặc trưng", "$\\rho$ biên", "$\\rho$ họ", "$\\rho$ có điều kiện", "$\\rho$ xu hướng", "Kết luận"],
              rows, note="Tương quan Spearman: $\\rho$ biên giữa giá trị và SHAP của cột; $\\rho$ họ giữa giá trị xấu nhất và tổng SHAP "
                         "của họ cột; $\\rho$ có điều kiện giữa giá trị và SHAP trong từng tầng của giá trị xấu nhất; "
                         "$\\rho$ xu hướng giữa mức xấu đi trong cửa sổ và SHAP.")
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
        table("monotone", "Ràng buộc đơn điệu theo chiều tác động trong y văn: PR-AUC ngoài fold trước và sau ràng buộc",
              ["Bài", "Số cột", "PR gốc", "PR ràng buộc", "$\\Delta$", "CI 95\\%", "Ý nghĩa"], rows)
    else:
        pending("monotone", "Ràng buộc đơn điệu theo y văn", why)

    rows = []
    for t, r in have.items():
        for x in r.get("imputation_dev") or []:
            rows.append([t.upper(), lab(x["strategy"]), str(x["n_features"]), f(x["pr_auc"]), f(x["roc_auc"]),
                         f(x["pr_auc_masked"]), f(x["oe_ratio_masked"], 2)])
    if rows:
        table("imputation", "So sánh bốn cách xử lý dữ liệu thiếu (kiểm định chéo cùng fold; hai cột phải: khi che ngẫu nhiên 50\\% thông tin)",
              ["Bài", "Cách xử lý", "Số cột", "PR-AUC", "ROC-AUC", "PR (50\\%)", "O/E (50\\%)"], rows)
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
        table("missing_mechanisms", "PR-AUC trên tập test theo tỷ lệ ca bị che và cơ chế thiếu dữ liệu",
              ["Bài", "Kịch bản", "0\\%", "50\\%", "100\\%", "O/E 100\\%"], rows)
    else:
        pending("missing_mechanisms", "PR-AUC theo cơ chế thiếu dữ liệu (MNAR, top-5 SHAP)", why)

    rows = []
    for t, r in have.items():
        sm = (r.get("subgroup_tests_test") or r.get("subgroup_tests_dev") or {}).get("summary") or {}
        for k in ("roc", "oe"):
            if k in sm:
                rows.append([t.upper(), {"roc": "ROC-AUC", "oe": "Hiệu chuẩn"}.get(k, esc(sm[k]["label"])), str(sm["n_groups_tested"]), str(sm[k]["raw"]), str(sm[k]["holm"]),
                             str(sm[k]["bh"]), ", ".join(lab(x) for x in sm[k]["significant_after_holm"][:3]) or "không có"])
    if rows:
        table("subgroup_multitest", "Cờ chênh lệch nhóm trước và sau hiệu chỉnh đa so sánh (Holm: FWER; BH: FDR)",
              ["Bài", "Kiểm định", "Số nhóm", "Thô", "Holm", "BH", "Còn ý nghĩa sau Holm"], rows,
              align="llrrrrp{0.3\\columnwidth}")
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
        table("drift_attribution", "AUC của bộ phân loại miền khi bỏ dần các đặc trưng nghi chịu ảnh hưởng của cách ghi dữ liệu",
              ["Bài", "Giai đoạn", "Đủ", "Bỏ tiền sử", "Bỏ thêm mã"], rows,
              note="Bỏ tiền sử: bỏ các cột tiền sử không giới hạn thời gian. Bỏ thêm mã: bỏ thêm các mã hành chính và mã ICD.")
    else:
        pending("drift_attribution", "Drift thật hay do cách ghi dữ liệu", why)

    rows = []
    for t, r in have.items():
        cf = r.get("conformal_test") or r.get("conformal_dev")
        cq = {round(c["capacity"], 2): c for c in (r.get("capacity_queue_test") or r.get("capacity_queue_dev") or [])}
        lc = {x["reason"]: x for x in (r.get("confidence_by_reason_test") or r.get("confidence_by_reason_dev") or [])}
        if cf:
            rows.append([t.upper(), pct(cf["coverage_class0"]) + " / " + pct(cf["coverage_class1"]), pct(cf["share_ambiguous"]),
                         f((lc.get("CONFORMAL_AMBIGUOUS") or {}).get("brier_scaled_ratio"), 2) + " / "
                         + f((lc.get("LOW_CONFIDENCE") or {}).get("brier_scaled_ratio"), 2),
                         pct((cq.get(0.1) or {}).get("positives_captured_share")) + " / "
                         + pct((cq.get(0.2) or {}).get("positives_captured_share"))])
    if rows:
        table("conformal_review", "Dự đoán conformal Mondrian ($\\alpha = 0{,}1$) và hàng đợi theo năng lực xem (tập test)",
              ["Bài", "Độ phủ lớp 0 / 1", "Tập \\{0,1\\}", "Brier chuẩn hoá", "Ca dương (10 / 20\\%)"], rows,
              note="Brier chuẩn hoá: tỷ số Brier$/\\bar y(1-\\bar y)$ của nhóm gắn cờ so với phần còn lại, cho cờ conformal / cờ "
                   "lệch giữa các mô hình fold; lớn hơn 1 nghĩa là cờ chọn đúng ca khó. "
                   "Cột cuối: tỷ lệ ca dương nằm trong hàng đợi khi người xem được 10\\% và 20\\% số ca.")
    else:
        pending("conformal_review", "Conformal và hàng đợi theo năng lực review", why)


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
                     pct(r["B0_gates_detected"], 0), pct(r["B1_gates_psi025_detected"], 0)])
    table("obs_scenarios", f"Phát hiện, chẩn đoán và đối chứng theo kịch bản sự cố ({ov['seeds']} lần lặp mỗi kịch bản, "
          f"lô {f(ov['rows_per_batch'], 0)} dòng mỗi giờ, dữ liệu giả)",
          ["Sự cố mô phỏng", "Trụ cột", "Phát hiện", "MTTD", "Top-1", "B0", "B1"],
          rows, align=r"p{0.3\columnwidth}lrrrrr", group=False,
          note="MTTD (phút) tính từ lúc lô lỗi đến, hoặc lúc lô lẽ ra phải đến, tới lúc có cảnh báo; 0,0 nghĩa là phát hiện ngay "
               "khi lô đến. Top-1: tỷ lệ chẩn đoán đúng nguyên nhân gốc ở vị trí đầu. B0, B1: tỷ lệ phát hiện của hai đối chứng.")
    m = ov["methods"]
    rows = [[esc(v["label"]), pct(v["detected"], 1), f(v["mttd_min"], 1), pct(v["false_alarm_rate"], 1)] for v in m.values()]
    table("obs_methods", f"Đối chứng: tỷ lệ phát hiện trên {ov['n_incidents']} sự cố và tỷ lệ báo động giả trên "
          f"{f(ov['clean_batches'], 0)} lô sạch", ["Phương pháp", "Phát hiện", "MTTD (phút)", "Báo giả / lô"], rows,
          align=r"p{0.36\columnwidth}rrr", group=False,
          note="MTTD tính trên các sự cố mà phương pháp đó phát hiện được; phương pháp phát hiện thêm sự cố khó (dịch chuyển nhỏ, "
               "lô trễ) nên có MTTD trung bình cao hơn.")
    sp, sk = load(o / "scale_pandas.json"), load(o / "scale_spark.json")
    rows = []
    if sp:
        for r in sp["results"]:
            rows.append(["pandas, 1 tiến trình", f(int(r["rows"]), 0), f(r["profile_s"], 2),
                         f(1000 * (r["evaluate_s"] + r["diagnose_s"] + r["impact_s"]), 0)])
    if sk:
        big = sorted({r["rows"] for r in sk["results"]})[-2:]
        for r in sorted((r for r in sk["results"] if r["rows"] in big), key=lambda x: (x["cores"], x["rows"])):
            rows.append([f"Spark local[{r['cores']}]", f(int(r["rows"]), 0), f(r["seconds"], 1), "--"])
    if rows:
        table("obs_scale", "Thời gian của bộ giám sát theo cỡ lô: lập hồ sơ một lượt quét; kiểm tra SLO, chẩn đoán và ước tính tác động",
              ["Cấu hình", "Số dòng", "Hồ sơ (s)", "Kiểm tra (ms)"], rows, align="lrrr", group=False,
              note="Kiểm tra: tổng thời gian kiểm tra SLO, chẩn đoán và ước tính tác động. Với Spark chỉ đo bước lập hồ sơ.")
    dst = REPORT / "figures" / "observability"
    dst.mkdir(parents=True, exist_ok=True)
    for png in o.glob("*.png"):
        copy_figure(png, dst / png.name)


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
    data_tables()
    feature_dictionary()
    model_table()
    bench_tables()
    observability_tables()
    if a.demo:
        DEMO_NOTE = r" \textcolor{red}{[DỮ LIỆU GIẢ --- chỉ để thử bố cục]}"
    trust_tables(ROOT / ("artifacts/demo_results" if a.demo else "results/trust"))
    v2_tables(ROOT / ("artifacts/demo_results" if a.demo else "results/trust"))
    risk_level_test(ROOT / ("artifacts/demo_results" if a.demo else "results/trust"))
    slide_numbers(ROOT / ("artifacts/demo_results" if a.demo else "results/trust"), a.demo)
    if not a.demo:
        import runpy
        runpy.run_path(str(ROOT / "tools/report_figures.py"), run_name="__main__")
    print(f"Đã ghi {len(list(GEN.glob('*.tex')))} bảng vào {GEN.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
