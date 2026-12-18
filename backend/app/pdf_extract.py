"""Đọc PDF (phiếu xét nghiệm, giấy ra viện…) thành đầu vào cho mô hình: chỉ ĐIỀN SẴN form, người dùng phải kiểm tra.

Cách làm có chủ đích đơn giản và kiểm chứng được (không dùng mô hình ngôn ngữ):
1. Lấy chữ trong PDF bằng pypdf (PDF có lớp chữ; PDF scan dạng ảnh cần OCR → báo lỗi rõ ràng).
2. Chuẩn hoá từng dòng: chữ thường, bỏ dấu tiếng Việt ("Natri" / "natri" / "NATRI" như nhau).
3. Mỗi dòng có tên một chỉ số (tiếng Việt hoặc tiếng Anh, viết tắt thường gặp) → lấy SỐ ĐẦU TIÊN sau tên đó.
   Đơn vị hệ SI hay gặp ở Việt Nam được quy đổi sang đơn vị của mô hình (creatinine µmol/L → mg/dL, urê mmol/L →
   BUN mg/dL, glucose mmol/L → mg/dL, hemoglobin g/L → g/dL) và mỗi lần quy đổi được ghi chú lại.
4. Nhiều kết quả của cùng một chỉ số → đầu tiên / thấp nhất / cao nhất / cuối cùng theo thứ tự xuất hiện trong file.
5. Mỗi giá trị trả kèm DÒNG GỐC làm bằng chứng để người dùng đối chiếu.

PDF chỉ được đọc trong bộ nhớ, không ghi ra đĩa hay CSDL. Không dùng với dữ liệu MIMIC thật (DUA PhysioNet).
"""
from __future__ import annotations

import io
import re
import unicodedata

MAX_BYTES = 10 * 1024 * 1024
MAX_PAGES = 30

_NUM = r"(-?\d+(?:[.,]\d+)?)"


def normalize(s: str) -> str:
    """Chữ thường, bỏ dấu tiếng Việt, gộp khoảng trắng. 'đ' → 'd'."""
    s = unicodedata.normalize("NFD", s.replace("đ", "d").replace("Đ", "D"))
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[ \t]+", " ", s).strip()


# Tên xét nghiệm → khoá concept (khớp trustworthy_ai.labels.CONCEPTS). Viết ở dạng đã chuẩn hoá (không dấu).
# Thứ tự quan trọng: tên dài/cụ thể đứng trước để "nt-probnp" không bị bắt thành "bnp", "anion gap" trước "gap"...
LAB_ALIASES: list[tuple[str, list[str]]] = [
    ("ntprobnp", ["nt-probnp", "nt probnp", "ntprobnp", "nt-pro bnp", "nt pro bnp"]),
    ("troponin_t", ["troponin t", "troponin-t", "hs-tnt", "hs tnt", "trop t"]),
    ("anion_gap", ["anion gap", "khoang trong anion"]),
    ("bicarbonate", ["bicarbonate", "hco3", "tco2", "co2 toan phan"]),
    ("creatinine", ["creatinine", "creatinin", "creat"]),
    ("bun", ["urea nitrogen", "bun", "ure mau", "urea", "ure"]),
    ("sodium", ["sodium", "natri", "na+"]),
    ("potassium", ["potassium", "kali", "k+"]),
    ("chloride", ["chloride", "clorua", "clo", "cl-"]),
    ("glucose", ["glucose", "duong huyet", "duong mau"]),
    ("hemoglobin", ["hemoglobin", "huyet sac to", "hgb", "hb"]),
    ("hematocrit", ["hematocrit", "hct"]),
    ("wbc", ["white blood cell", "wbc", "bach cau"]),
    ("platelet", ["platelet", "plt", "tieu cau"]),
    ("rdw", ["rdw-cv", "rdw"]),
    ("lactate", ["lactate", "lactat", "acid lactic"]),
    ("albumin", ["albumin"]),
    ("magnesium", ["magnesium", "magie", "magne"]),
    ("bilirubin", ["bilirubin toan phan", "total bilirubin", "bilirubin tp", "bilirubin"]),
    ("inr", ["inr"]),
]

# Sinh hiệu: concept → (tên đặc trưng mean, max, min). Huyết áp "120/80" tách riêng.
VITAL_ALIASES: list[tuple[str, list[str]]] = [
    ("hr", ["heart rate", "nhip tim", "tan so tim", "mach", "pulse", "hr"]),
    ("rr", ["respiratory rate", "nhip tho", "tan so tho", "rr"]),
    ("spo2", ["spo2", "sp02", "do bao hoa oxy"]),
    ("temp", ["temperature", "nhiet do", "than nhiet", "temp"]),
]
BP_ALIASES = ["huyet ap", "blood pressure", "bp", "ha"]

HX_ALIASES: dict[str, list[str]] = {
    "ckd": ["suy than man", "benh than man", "chronic kidney disease", "ckd"],
    "diabetes": ["dai thao duong", "tieu duong", "diabetes"],
    "afib": ["rung nhi", "atrial fibrillation", "afib"],
    "copd": ["copd", "benh phoi tac nghen man tinh", "chronic obstructive"],
    "hypertension": ["tang huyet ap", "hypertension"],
    "cad": ["benh mach vanh", "benh dong mach vanh", "coronary artery disease", "cad"],
    "prior_mi": ["nhoi mau co tim", "myocardial infarction", "nstemi", "stemi"],
    "stroke": ["dot quy", "tai bien mach mau nao", "stroke"],
}
_NEGATION = re.compile(r"\b(khong|chua|phu nhan|no|denies|without|negative)\b")


def _alias_re(alias: str) -> re.Pattern:
    # ranh giới "từ": không dính chữ/số phía trước, phía sau (kể cả alias kết thúc bằng + / -)
    return re.compile(r"(?<![a-z0-9])" + re.escape(alias) + r"(?![a-z0-9])")


_LAB_RES = [(k, [_alias_re(a) for a in al]) for k, al in LAB_ALIASES]
_VITAL_RES = [(k, [_alias_re(a) for a in al]) for k, al in VITAL_ALIASES]
_BP_RES = [_alias_re(a) for a in BP_ALIASES]


def _num(s: str) -> float:
    return float(s.replace(",", "."))


def _value_after(line: str, end: int) -> tuple[float, str] | None:
    """Số đầu tiên sau tên chỉ số, cho phép chen giữa tối đa 30 ký tự không phải số (":", "=", "(mg/dL)",
    "huyết thanh"…) và ký hiệu so sánh '<'/'>'. Trả (giá trị, ngữ cảnh đơn vị = phần chen giữa + phần sau số)."""
    m = re.match(r"(?P<pre>[^0-9\n]{0,30}?)[<>≤≥]?\s*" + _NUM, line[end:])
    if not m:
        return None
    return _num(m.group(2)), line[end + m.end():][:15] + " | " + m.group("pre")


def _convert(concept: str, v: float, rest: str) -> tuple[float, str | None]:
    """Quy đổi đơn vị SI → đơn vị của mô hình theo chữ ngay sau giá trị. Trả (giá trị, ghi chú hoặc None)."""
    u = rest.replace("µ", "u").replace("μ", "u")
    has = lambda pat: re.search(r"(?<![a-z])" + pat, u) is not None  # noqa: E731
    if concept == "creatinine" and has(r"umol/l"):
        return round(v / 88.4, 3), "creatinine µmol/L → mg/dL (÷ 88,4)"
    if concept == "bun" and has(r"mmol/l"):
        return round(v * 2.8, 2), "urê mmol/L → BUN mg/dL (× 2,8)"
    if concept == "glucose" and has(r"mmol/l"):
        return round(v * 18.0, 1), "glucose mmol/L → mg/dL (× 18)"
    if concept in ("hemoglobin", "albumin") and has(r"g/l(?![a-z])"):
        return round(v / 10.0, 2), f"{concept} g/L → g/dL (÷ 10)"
    if concept == "lactate" and has(r"mg/dl"):
        return round(v / 9.01, 2), "lactate mg/dL → mmol/L (÷ 9,01)"
    if concept == "temp" and (has(r"°f") or v > 50):
        return round((v - 32) / 1.8, 1), "nhiệt độ °F → °C"
    return v, None


def _hits(line: str) -> list[tuple[int, int, str, str]]:
    """Mọi tên chỉ số trong một dòng: (đầu, cuối, loại lab|vital|bp, khoá), bỏ các lần khớp chồng lên nhau
    (ưu tiên khớp bắt đầu sớm hơn, rồi dài hơn: "nt-probnp" thắng "bnp")."""
    found = []
    for kind, table in (("lab", _LAB_RES), ("vital", _VITAL_RES)):
        for key, regs in table:
            for r in regs:
                found += [(m.start(), m.end(), kind, key) for m in r.finditer(line)]
    for r in _BP_RES:
        found += [(m.start(), m.end(), "bp", "bp") for m in r.finditer(line)]
    found.sort(key=lambda h: (h[0], -(h[1] - h[0])))
    out, last_end = [], -1
    for h in found:
        if h[0] >= last_end:
            out.append(h)
            last_end = h[1]
    return out


def extract_text(pdf_bytes: bytes) -> tuple[str, int]:
    from pypdf import PdfReader
    reader = PdfReader(io.BytesIO(pdf_bytes))
    if reader.is_encrypted:
        try:
            reader.decrypt("")
        except Exception as e:  # noqa: BLE001
            raise ValueError("PDF có mật khẩu, không đọc được") from e
    n = len(reader.pages)
    text = "\n".join((p.extract_text() or "") for p in reader.pages[:MAX_PAGES])
    return text, n


def extract_fields(text: str, features: list[str]) -> dict:
    """Từ chữ thuần → {fields, evidence, notes}. Chỉ trả đặc trưng có trong lược đồ `features` của mô hình."""
    want = set(features)
    labs: dict[str, list[tuple[float, str]]] = {}
    vitals: dict[str, list[tuple[float, str]]] = {}
    hx: dict[str, str] = {}
    single: dict[str, tuple[float | str, str]] = {}
    notes: list[str] = []

    for raw in text.splitlines():
        line = normalize(raw)
        if not line:
            continue
        ev = raw.strip()[:160]
        hits = _hits(line)
        for i, (_, end, kind, key) in enumerate(hits):
            seg = line[:hits[i + 1][0]] if i + 1 < len(hits) else line   # số phải nằm trước tên chỉ số kế tiếp
            if kind == "bp":
                m2 = re.match(r"[^0-9\n]{0,12}?(\d{2,3})\s*/\s*(\d{2,3})", seg[end:])
                if m2:
                    vitals.setdefault("sbp", []).append((float(m2.group(1)), ev))
                    vitals.setdefault("dbp", []).append((float(m2.group(2)), ev))
                continue
            if key == "hr" and seg[end:].lstrip().startswith(("vanh", "mau", "mau nao")):
                continue                                   # "mạch vành", "mạch máu" không phải mạch (nhịp tim)
            got = _value_after(seg, end)
            if not got:
                continue
            v, rest = got
            v, note = _convert(key, v, rest)
            (labs if kind == "lab" else vitals).setdefault(key, []).append((v, ev))
            if note and note not in notes:
                notes.append(note)
        m = re.search(r"(?<![a-z])(tuoi|age)(?![a-z])[\s:=]*(\d{1,3})", line)
        if m and "age" not in single:
            single["age"] = (float(m.group(2)), ev)
        m = re.search(r"(?<![a-z])(gioi tinh|gioi|sex|gender)(?![a-z])[\s:=]*([a-z]+)", line)
        if m and "gender_male" not in single:
            g = m.group(2)
            if g in ("nam", "male", "m"):
                single["gender_male"] = (1, ev)
            elif g in ("nu", "female", "f"):
                single["gender_male"] = (0, ev)
        for k, aliases in HX_ALIASES.items():
            for a in aliases:
                am = _alias_re(a).search(line)
                if am and k not in hx:
                    if _NEGATION.search(line[max(0, am.start() - 25):am.start()]):
                        continue
                    hx[k] = ev

    fields: dict[str, float | int | str] = {}
    evidence: dict[str, str] = {}

    def put(name: str, value, ev: str) -> None:
        if name in want:
            fields[name] = value
            evidence[name] = ev

    for key, vals in labs.items():
        xs = [v for v, _ in vals]
        put(f"{key}_first", xs[0], vals[0][1])
        put(f"{key}_min", min(xs), vals[xs.index(min(xs))][1])
        put(f"{key}_max", max(xs), vals[xs.index(max(xs))][1])
        put(f"{key}_last", xs[-1], vals[-1][1])
    vmap = {"hr": ("hr_mean", "hr_max", None), "rr": ("rr_mean", "rr_max", None), "spo2": (None, None, "spo2_min"),
            "temp": (None, "temp_max_c", None), "sbp": ("sbp_mean", None, "sbp_min"), "dbp": ("dbp_mean", None, None)}
    for key, vals in vitals.items():
        xs = [v for v, _ in vals]
        mean_f, max_f, min_f = vmap[key]
        if mean_f:
            put(mean_f, round(sum(xs) / len(xs), 1), vals[0][1])
        if max_f:
            put(max_f, max(xs), vals[xs.index(max(xs))][1])
        if min_f:
            put(min_f, min(xs), vals[xs.index(min(xs))][1])
    if "sbp" in vitals and "dbp" in vitals and "mbp_min" in want:
        mbp = [(s + 2 * d) / 3 for (s, _), (d, _) in zip(vitals["sbp"], vitals["dbp"])]
        put("mbp_min", round(min(mbp), 1), vitals["sbp"][0][1])
        notes.append("huyết áp trung bình tính từ (tâm thu + 2 × tâm trương) / 3")
    if vitals and "vitals_missing" in want:
        fields["vitals_missing"] = 0
    for name, (v, ev) in single.items():
        put(name, v, ev)
    for k, ev in hx.items():
        put(f"hx_{k}", 1, ev)
    if hx:
        notes.append("tiền sử chỉ đánh dấu bệnh ĐƯỢC NHẮC ĐẾN; bệnh không nhắc đến để trống, cần người dùng bổ sung")
    return {"fields": fields, "evidence": evidence, "notes": notes}


def extract_pdf(pdf_bytes: bytes, features: list[str]) -> dict:
    if len(pdf_bytes) > MAX_BYTES:
        raise ValueError(f"PDF lớn hơn {MAX_BYTES // (1024 * 1024)} MB")
    if not pdf_bytes.startswith(b"%PDF"):
        raise ValueError("File không phải PDF")
    try:
        text, n_pages = extract_text(pdf_bytes)
    except ValueError:
        raise
    except Exception as e:  # noqa: BLE001 — PDF hỏng
        raise ValueError(f"Không đọc được PDF: {type(e).__name__}") from e
    if len(text.strip()) < 20:
        raise ValueError("PDF không có lớp chữ (có thể là bản scan dạng ảnh). Hệ thống chưa hỗ trợ OCR: "
                         "hãy dùng PDF xuất trực tiếp từ phần mềm xét nghiệm, hoặc nhập tay.")
    out = extract_fields(text, features)
    out.update({"n_pages": n_pages, "pages_read": min(n_pages, MAX_PAGES), "text_chars": len(text)})
    if n_pages > MAX_PAGES:
        out["notes"].append(f"chỉ đọc {MAX_PAGES} trang đầu / {n_pages} trang")
    return out
