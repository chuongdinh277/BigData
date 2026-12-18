"""Chẩn đoán nguyên nhân gốc, ước tính tác động xuôi dòng và đề xuất khắc phục cho các cảnh báo của một lô.

Chẩn đoán dựa trên luật có bằng chứng: mỗi giả thuyết nhận điểm từ các kiểm tra vi phạm và từ hồ sơ lô
(ví dụ tỷ số trung bình mới/cũ khớp một hệ số đổi đơn vị đã biết), rồi được định vị về tầng pipeline
đầu tiên có số dòng lệch (manifest.stage_rows) hoặc về tầng sinh ra họ cột bị ảnh hưởng.
"""
from __future__ import annotations

from collections import Counter
from typing import Any

import numpy as np

from observability.contract import Contract, STAGES, tasks_using
from observability.monitor import FAIL, PASS, Reference

# Hệ số đổi đơn vị hay gặp giữa phòng xét nghiệm Mỹ (mg/dL) và SI (Việt Nam, châu Âu)
UNIT_FACTORS = {"creatinine": 88.4, "glucose": 0.0555, "bun": 0.357, "hemoglobin": 10.0, "albumin": 10.0,
                "bilirubin": 17.1, "magnesium": 0.411, "troponin_t": 1000.0, "lactate": 9.0}

CAUSES = {
    "leakage_column": ("Cột bị cấm (thông tin tương lai) xuất hiện trong Gold", "features"),
    "schema_drop": ("Thiếu cột so với hợp đồng", "features"),
    "type_change": ("Kiểu dữ liệu của cột bị đổi (suy luận kiểu / ghi chuỗi)", "silver"),
    "schema_extra": ("Cột lạ ngoài hợp đồng", "features"),
    "duplicate_load": ("Lô bị ghi trùng (khoá lặp)", "gold"),
    "partial_load": ("Mất dữ liệu: lô thiếu dòng", "cohort"),
    "parse_failure": ("Giá trị không đọc được thành số (chuỗi, giá trị bị chặn) → thiếu", "silver"),
    "source_missing": ("Bảng nguồn thiếu / join hỏng: cả họ cột cùng nguồn bị thiếu", "silver"),
    "unit_change": ("Đơn vị đo bị đổi", "silver"),
    "out_of_range": ("Giá trị ngoài khoảng sinh lý", "silver"),
    "distribution_shift": ("Dịch chuyển phân phối (quần thể, thực hành, mã hoá)", "bronze"),
    "label_shift": ("Tỷ lệ kết cục thay đổi", "cohort"),
    "time_window_error": ("Sai mốc dự đoán / cửa sổ thời gian (nguy cơ rò rỉ)", "features"),
    "label_join_error": ("Nhãn sai giá trị (join nhãn hỏng)", "cohort"),
    "upstream_delay": ("Lô không đến đúng hạn", "pipeline"),
    "stale_source": ("Dữ liệu cũ: pipeline xử lý lại ảnh chụp cũ", "bronze"),
    "pipeline_failure": ("Một bước pipeline lỗi", "pipeline"),
    "slow_step": ("Một bước pipeline chạy quá lâu", "pipeline"),
}

REMEDIATION = {
    "leakage_column": ["Chặn phát hành lô (cổng FAIL)", "Bỏ cột khỏi bước features theo contracts/gold_schema_*.json",
                       "Chạy lại: bash tools/run_batch.sh A"],
    "schema_drop": ["Chặn phát hành lô", "So sánh mã features.py với commit trước; chạy lại bước features",
                    "API giữ gói mô hình cũ (không đổi MODEL_VERSION_*)"],
    "type_change": ["Đọc Silver bằng schema khai báo, không suy luận kiểu", "Chạy lại Bronze → Silver cho bảng nguồn"],
    "schema_extra": ["Xác nhận cột mới có trong hợp đồng chưa; nếu không, bỏ khỏi Gold"],
    "duplicate_load": ["Khử trùng theo khoá chính", "Ghi Gold kiểu ghi đè theo phân vùng (idempotent) thay vì append"],
    "partial_load": ["Cách ly lô (quarantine)", "Kiểm tra số dòng từng tầng trong manifest; nạp lại từ tầng đầu tiên lệch"],
    "parse_failure": ["Đọc giá trị bị chặn (<x, >x) thành số kèm cờ censored", "Kiểm tra count_censored_labs.py; tạo lại Gold"],
    "source_missing": ["Kiểm tra bảng nguồn trên S3 (check_s3.py) và join", "Chạy lại Silver và features"],
    "unit_change": ["Đổi về đơn vị chuẩn theo configs/feature_items.yaml (unit_hint)", "Thêm audit_event_units vào lượt A",
                    "Chặn dự đoán dùng cột này tới khi sửa"],
    "out_of_range": ["Loại giá trị ngoài khoảng sinh lý; kiểm tra đơn vị và nguồn"],
    "distribution_shift": ["Theo dõi; thu thập kết cục thật (POST /outcomes)", "Khi có nhãn: hiệu chỉnh intercept, rồi mới học lại"],
    "label_shift": ["Kiểm tra định nghĩa nhãn và cohort", "Hiệu chỉnh lại intercept khi xác nhận tỷ lệ nền đổi thật"],
    "time_window_error": ["Chặn phát hành lô", "Chạy lại kiểm tra lineage (quality.py) và sửa mốc dự đoán"],
    "label_join_error": ["Chặn phát hành lô", "Kiểm tra labels.py và đối chiếu chéo nhãn giữa các nguồn"],
    "upstream_delay": ["Kiểm tra lượt chạy (tmux, log trên S3) và trạng thái EC2/EMR", "Chạy lại lượt bị lỡ"],
    "stale_source": ["Kiểm tra đường dẫn Bronze/Silver trỏ đúng phiên bản", "Chạy lại từ Silver"],
    "pipeline_failure": ["Đọc log bước lỗi; chạy lại bước", "Giữ Gold và gói mô hình cũ"],
    "slow_step": ["Xem Spark UI / physical plan; kiểm tra broadcast và số partition"],
}


def _failing(checks, name=None, pillar=None):
    return [c for c in checks if c["status"] != PASS and (name is None or c["check"].split("@")[0] == name)
            and (pillar is None or c["pillar"] == pillar)]


def _cols(checks, name):
    out = []
    for c in _failing(checks, name):
        out += c["columns"]
    return list(dict.fromkeys(out))


def diagnose(checks: list[dict], prof: dict, ref: Reference, manifest: dict | None = None) -> list[dict]:
    """Trả danh sách giả thuyết nguyên nhân, xếp theo điểm giảm dần."""
    c: Contract = ref.contract
    hyp: list[dict] = []

    def add(cause, score, evidence, columns=(), stage=None):
        hyp.append({"cause": cause, "title": CAUSES[cause][0], "score": round(float(score), 3), "evidence": evidence,
                    "columns": list(columns), "stage": stage or CAUSES[cause][1]})

    if f := _cols(checks, "forbidden_columns"):
        add("leakage_column", 10, f"cột cấm: {', '.join(f)}", f)
    if (tm := _cols(checks, "type_mismatch")):
        add("type_change", 9, f"{len(tm)} cột đổi kiểu", tm)
    if (mc := _cols(checks, "missing_columns")):
        src = Counter(c.source.get(x, "?") for x in mc)
        add("schema_drop", 8.5, f"thiếu {len(mc)} cột; nguồn chủ yếu: {src.most_common(1)[0][0]}", mc)
    if (ec := _cols(checks, "extra_columns")):
        add("schema_extra", 3, f"{len(ec)} cột lạ", ec)
    if _failing(checks, "duplicate_keys"):
        add("duplicate_load", 8, f"{prof['dup_keys']} khoá lặp trên {prof['rows']} dòng", c.primary_key)
    if (t := _failing(checks, "prediction_time_offset")):
        add("time_window_error", 9.5, f"{t[0]['observed']} dòng lệch admittime + 24h", ["prediction_time"])
    if (t := _failing(checks, "label_invalid")):
        add("label_join_error", 9, f"{t[0]['observed']} nhãn ngoài {{0,1}}", [c.label])

    # Khối lượng: định vị tầng đầu tiên lệch theo manifest
    if (v := _failing(checks, "row_count_deviation")):
        stage, ev = None, f"số dòng lệch {v[0]['observed']:+.0%} so với trung vị tham chiếu"
        sr = (manifest or {}).get("stage_rows", {})
        for st in STAGES:
            if st in sr and st in ref.stage_rows and ref.stage_rows[st]:
                d = (sr[st] - ref.stage_rows[st]) / ref.stage_rows[st]
                if abs(d) > 0.2:
                    stage, ev = st, ev + f"; tầng đầu tiên lệch: {st} ({d:+.0%})"
                    break
        add("partial_load" if v[0]["observed"] < 0 else "duplicate_load", 7 if v[0]["status"] == FAIL else 4, ev,
            stage=stage)

    # Thiếu tăng đột biến: một họ cột → lỗi đọc giá trị; nhiều họ cùng nguồn → mất bảng/join
    if (nu := _cols(checks, "null_rate_increase")):
        fam = Counter(c.family.get(x, x) for x in nu)
        src = Counter(c.source.get(x, "?") for x in nu)
        if len(fam) >= 3 and src.most_common(1)[0][1] >= 0.8 * len(nu):
            add("source_missing", 7.5, f"{len(nu)} cột thuộc {len(fam)} họ cùng nguồn {src.most_common(1)[0][0]} tăng thiếu", nu)
        else:
            top = fam.most_common(1)[0][0]
            add("parse_failure", 7.5, f"họ {top}: tỷ lệ thiếu tăng ở {len(nu)} cột", nu)
    # Ngoài khoảng: nếu tỷ số trung bình khớp hệ số đổi đơn vị → đổi đơn vị
    if (oo := _cols(checks, "out_of_range")):
        best = None
        for col in oo:
            fam = c.family.get(col, col)
            d, r = prof["num"].get(col), ref.profile["num"].get(col)
            if not d or not r or not d["n"] or not r["n"] or r["sum"] == 0:
                continue
            ratio = (d["sum"] / d["n"]) / (r["sum"] / r["n"])
            f = UNIT_FACTORS.get(fam)
            if f and abs(np.log(ratio / f)) < 0.25:
                best = (fam, ratio, f)
                break
        if best:
            add("unit_change", 8.8, f"{best[0]}: trung bình gấp {best[1]:.1f} lần tham chiếu, khớp hệ số {best[2]}", oo)
        else:
            add("out_of_range", 6.5, f"{len(oo)} cột vượt khoảng sinh lý", oo)
    # Dịch chuyển phân phối không kèm lỗi định dạng
    if (ps := _cols(checks, "psi_over_null")):
        explained = set(_cols(checks, "out_of_range")) | set(_cols(checks, "null_rate_increase"))
        rest = [x for x in ps if x not in explained]
        if rest:
            fam = Counter(c.family.get(x, x) for x in rest)
            add("distribution_shift", 4 + min(len(rest), 10) * 0.2,
                f"{len(rest)} cột vượt ngưỡng PSI null; họ chính: {fam.most_common(1)[0][0]}", rest)
    if _failing(checks, "label_rate_z"):
        z = _failing(checks, "label_rate_z")[0]["observed"]
        add("label_shift", 4.5, f"tỷ lệ dương lệch z = {z}", [c.label])
    if (fr := _failing(checks, "batch_delay_minutes")):
        add("upstream_delay", 8, f"trễ {fr[0]['observed']} phút (SLO {fr[0]['threshold']})")
    if (fr := _failing(checks, "data_age_hours")):
        add("stale_source", 7, f"dữ liệu mới nhất cách thời điểm lô {fr[0]['observed']} giờ")
    if (fs := _cols(checks, "failed_steps")) or _failing(checks, "status"):
        add("pipeline_failure", 9.2, f"bước lỗi: {', '.join(fs) or (manifest or {}).get('status')}", fs)
    if (sl := _cols(checks, "slow_steps")):
        add("slow_step", 3, f"bước chậm: {', '.join(sl)}", sl)
    return sorted(hyp, key=lambda h: -h["score"])


def impact(hyp: dict, prof: dict, ref: Reference, importance: dict[str, float] | None = None,
           score_shift: dict | None = None) -> dict[str, Any]:
    """Ước tính tác động xuôi dòng của nguyên nhân gốc: bài toán, đặc trưng, tầm quan trọng mô hình, số dòng."""
    c = ref.contract
    cols = [x for x in hyp["columns"] if x in c.features] or []
    tasks = sorted({t for x in cols for t in tasks_using(x)}) or [c.task.upper()]
    imp = importance or {}
    tot = sum(imp.values()) or 1.0
    share = float(sum(imp.get(x, 0.0) for x in cols) / tot) if imp else None
    rows = prof["rows"]
    if hyp["cause"] in ("parse_failure", "source_missing"):
        affected = max((prof["num"][x]["null"] - ref.profile["num"][x]["null"] * rows /
                        max(ref.profile["num"][x]["n"] + ref.profile["num"][x]["null"], 1)) for x in cols if x in prof["num"]) \
            if cols else rows
    elif hyp["cause"] in ("unit_change", "out_of_range"):
        affected = max((prof["num"][x]["oor"] for x in cols if x in prof["num"]), default=rows)
    elif hyp["cause"] == "duplicate_load":
        affected = prof["dup_keys"]
    elif hyp["cause"] == "partial_load":          # ca lẽ ra phải có trong lô nhưng mất → mất dự đoán
        affected = max(ref.rows_median - rows, 0)
    else:
        affected = rows
    base = ref.rows_median if hyp["cause"] == "partial_load" else rows
    blocking = hyp["cause"] in ("leakage_column", "schema_drop", "type_change", "time_window_error",
                                "label_join_error", "pipeline_failure", "duplicate_load", "unit_change", "parse_failure",
                                "source_missing", "partial_load")
    sev = "HIGH" if blocking or (share or 0) > 0.10 else "MEDIUM" if hyp["cause"] in ("distribution_shift", "label_shift",
                                                                                       "upstream_delay", "stale_source") else "LOW"
    out = {"tasks": tasks, "features": cols[:20], "n_features": len(cols), "importance_share": share,
           "rows_affected": int(max(affected, 0)), "rows_share": round(float(max(affected, 0)) / max(base, 1), 3),
           "consumers": ["Gold " + "/".join(tasks), "gói mô hình (lượt B, D)", "API /predict, hàng đợi review",
                         "báo cáo results/"], "severity": sev, "block_publish": blocking}
    if score_shift:
        out["score_shift"] = score_shift
    return out


def remediate(hyp: dict) -> list[str]:
    return REMEDIATION.get(hyp["cause"], ["Điều tra thủ công"])
