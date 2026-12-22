"""Tạo phiếu xét nghiệm PDF GIẢ để thử chức năng "Đọc từ PDF" (POST /api/v1/extract/<task>) và dùng trong test.

Không cần thư viện ngoài: tự ghi một PDF 1 trang tối giản, font Helvetica chuẩn. Vì font chuẩn không có dấu tiếng
Việt nên nội dung viết không dấu (bộ đọc PDF chuẩn hoá bỏ dấu, nên PDF thật có dấu vẫn đọc như nhau).

Chạy:  python tools/make_demo_pdf.py --out sample_data/phieu_xet_nghiem_demo.pdf
Không chứa dữ liệu bệnh nhân thật nào.
"""
from __future__ import annotations

import argparse
from pathlib import Path

DEMO_LINES = [
    "BENH VIEN DEMO - PHIEU KET QUA XET NGHIEM (DU LIEU GIA, KHONG PHAI BENH NHAN THAT)",
    "Ho ten: NGUYEN VAN DEMO    Tuoi: 78    Gioi tinh: Nam    Khoa: Tim mach",
    "Chan doan: Suy tim mat bu cap",
    "",
    "SINH HOA MAU                 Ket qua      Don vi       Tham chieu",
    "Creatinin                    168          umol/L       62 - 106",
    "Ure                          14.2         mmol/L       2.5 - 7.5",
    "Natri (Na+)                  129          mmol/L       135 - 145",
    "Kali (K+)                    5.4          mmol/L       3.5 - 5.0",
    "Clo (Cl-)                    95           mmol/L       98 - 106",
    "Glucose                      10.1         mmol/L       3.9 - 6.4",
    "Albumin                      29           g/L          35 - 50",
    "NT-proBNP                    12450        pg/mL        < 125",
    "Troponin T hs                0.048        ng/mL        < 0.014",
    "Lactat                       3.1          mmol/L       0.5 - 2.2",
    "",
    "HUYET HOC",
    "Hemoglobin                   98           g/L          130 - 170",
    "Hematocrit                   30.5         %            40 - 50",
    "Bach cau (WBC)               13.8         G/L          4 - 10",
    "Tieu cau (PLT)               152          G/L          150 - 400",
    "INR                          1.6                       0.8 - 1.2",
    "",
    "SINH HIEU LUC NHAP VIEN",
    "Mach: 112 lan/phut    Huyet ap: 92/58 mmHg    Nhip tho: 26 lan/phut    SpO2: 88 %    Nhiet do: 37.8",
    "",
    "Tien su: tang huyet ap, dai thao duong type 2, rung nhi, suy than man. Khong co tien su dot quy.",
    "Ket qua lan 2 (sau 12 gio): Creatinin 185 umol/L    Kali (K+) 5.8 mmol/L",
]


def _esc(s: str) -> str:
    return s.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def make_pdf(lines: list[str]) -> bytes:
    """PDF 1 trang A4, mỗi phần tử của `lines` là một dòng chữ (chỉ ASCII)."""
    ops = ["BT", "/F1 9 Tf", "11 TL", "40 800 Td"] + [f"({_esc(x)}) Tj T*" for x in lines] + ["ET"]
    stream = "\n".join(ops).encode("latin-1")
    objs = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R "
        b"/Resources << /Font << /F1 5 0 R >> >> >>",
        b"<< /Length " + str(len(stream)).encode() + b" >>\nstream\n" + stream + b"\nendstream",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>",
    ]
    out = bytearray(b"%PDF-1.4\n")
    offsets = []
    for i, o in enumerate(objs, 1):
        offsets.append(len(out))
        out += f"{i} 0 obj\n".encode() + o + b"\nendobj\n"
    xref = len(out)
    out += f"xref\n0 {len(objs) + 1}\n0000000000 65535 f \n".encode()
    out += b"".join(f"{off:010d} 00000 n \n".encode() for off in offsets)
    out += f"trailer\n<< /Size {len(objs) + 1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode()
    return bytes(out)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--out", default="sample_data/phieu_xet_nghiem_demo.pdf")
    a = ap.parse_args()
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    Path(a.out).write_bytes(make_pdf(DEMO_LINES))
    print(f"Đã ghi {a.out}")


if __name__ == "__main__":
    main()
