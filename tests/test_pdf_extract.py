"""Đọc PDF → đầu vào mô hình: nhận tên chỉ số tiếng Việt/Anh, quy đổi đơn vị SI, phủ định tiền sử, lỗi rõ ràng."""
from __future__ import annotations

import pytest

from backend.app.pdf_extract import extract_fields, extract_pdf, normalize
from tools.make_demo_pdf import DEMO_LINES, make_pdf
from trustworthy_ai.labels import CONCEPTS

FEATS = ([f"{c}_{s}" for c in CONCEPTS for s in ("first", "min", "max", "last")]
         + ["age", "gender_male", "hr_mean", "hr_max", "rr_mean", "rr_max", "sbp_min", "sbp_mean", "dbp_mean",
            "mbp_min", "spo2_min", "temp_max_c", "vitals_missing"]
         + [f"hx_{k}" for k in ("ckd", "diabetes", "afib", "copd", "hypertension", "cad", "prior_mi", "stroke")])


def test_normalize_strips_vietnamese_marks():
    assert normalize("  Đường HUYẾT  ") == "duong huyet"


def test_vietnamese_report_with_si_units():
    txt = "\n".join([
        "Họ tên: NGUYỄN VĂN A   Tuổi: 74   Giới tính: Nữ",
        "Creatinin   150 µmol/L   (62-106)      Urê 12,5 mmol/L",
        "Hemoglobin 105 g/L      HbA1c 7.2 %",
        "NT-proBNP (pg/mL) 8500",
        "Mạch: 110 lần/phút   Huyết áp: 95/60 mmHg   SpO2 89 %",
        "Bệnh mạch vành: hẹp 2 nhánh",
        "Tiền sử: tăng huyết áp. Không có tiền sử đột quỵ.",
    ])
    f = extract_fields(txt, FEATS)["fields"]
    assert f["creatinine_first"] == pytest.approx(150 / 88.4, abs=1e-3)      # µmol/L → mg/dL
    assert f["bun_first"] == pytest.approx(35.0)                              # urê mmol/L × 2,8
    assert f["hemoglobin_first"] == pytest.approx(10.5)                       # g/L → g/dL; HbA1c không bị bắt
    assert f["ntprobnp_first"] == 8500                                        # đơn vị đứng trước số
    assert (f["hr_mean"], f["sbp_min"], f["dbp_mean"], f["spo2_min"]) == (110, 95, 60, 89)   # nhiều chỉ số / dòng
    assert f["age"] == 74 and f["gender_male"] == 0
    assert f["hx_hypertension"] == 1 and f["hx_cad"] == 1
    assert "hx_stroke" not in f                                               # "không có tiền sử đột quỵ"
    assert f["hr_max"] == 110                                                 # "mạch vành: 2" không thành nhịp tim


def test_repeated_results_give_first_min_max_last():
    f = extract_fields("Kali 4.1\nKali 5.6\nKali 4.8", FEATS)["fields"]
    assert (f["potassium_first"], f["potassium_min"], f["potassium_max"], f["potassium_last"]) == (4.1, 4.1, 5.6, 4.8)


def test_only_schema_fields_are_returned():
    f = extract_fields("Natri 131\nKali 5.2", ["sodium_first"])["fields"]
    assert f == {"sodium_first": 131}


def test_demo_pdf_end_to_end():
    out = extract_pdf(make_pdf(DEMO_LINES), FEATS)
    f = out["fields"]
    assert out["n_pages"] == 1 and len(f) > 60
    assert f["creatinine_max"] == pytest.approx(185 / 88.4, abs=1e-3) and f["potassium_last"] == 5.8
    assert f["vitals_missing"] == 0 and "hx_stroke" not in f
    assert all(k in out["evidence"] for k in f if k != "vitals_missing")


@pytest.mark.parametrize("data, msg", [(b"not a pdf", "không phải PDF"),
                                       (make_pdf([" "]), "không có lớp chữ")])
def test_bad_files_are_rejected_clearly(data, msg):
    with pytest.raises(ValueError, match=msg):
        extract_pdf(data, FEATS)
