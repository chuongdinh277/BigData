"""Quan sát dữ liệu (data observability) cho luồng Gold của HeartGuard AI.

Sáu trụ cột: độ tươi mới, khối lượng, lược đồ, phân phối, nguồn gốc (lineage) và sức khoẻ pipeline,
mỗi trụ cột có Data SLO trong configs/data_slos.yaml. Luồng xử lý một lô:

    profile (pandas hoặc Spark, một lượt quét) → monitor.evaluate (so với tham chiếu và SLO)
    → diagnose.diagnose (nguyên nhân gốc + tầng nghi lỗi) → diagnose.impact (tác động xuôi dòng)
    → diagnose.remediate (biện pháp khắc phục) → incidents.IncidentLog (MTTD, MTTDiag).

Bộ giám sát chỉ làm việc trên hồ sơ tổng hợp (profile) của lô, không giữ dòng bệnh nhân.
"""
from observability.contract import Contract
from observability.incidents import IncidentLog
from observability.monitor import Monitor, Reference

__all__ = ["Contract", "IncidentLog", "Monitor", "Reference"]
