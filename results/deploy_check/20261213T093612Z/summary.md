# Kiểm chứng triển khai HeartGuard AI — PASSED

URL: `http://localhost:8080` · thời điểm (UTC): 2026-12-13T09:36:11+00:00

| Kiểm tra | Kết quả | Chi tiết |
|---|---|---|
| API trả lời /health | ✅ | HTTP 200 |
| Đủ 3 bài toán đã nạp | ✅ | p1=p1-xgboost-20261212-f4920db, p2=p2-lightgbm-20261212-f4920db, p3=p3-xgboost-20261212-f4920db |
| Không gói nào là gói DEMO | ✅ | demo: không |
| Nạp gói từ S3 (MODEL_SOURCE=s3) | ✅ | model_source=s3 |
| P1: đúng gói của lượt D | ✅ | đang chạy p1-xgboost-20261212-f4920db · results/ ghi p1-xgboost-20261212-f4920db |
| P1: ngưỡng HIGH khớp results/ | ✅ | 0.1630 so với 0.1630 |
| P1: dự đoán đủ thẻ tin cậy | ✅ | HTTP 200 · p=0.00458 · LOW · p1-xgboost-20261212-f4920db |
| P1: kiểm tra drift lô mới | ✅ | HTTP 200 |
| P2: đúng gói của lượt D | ✅ | đang chạy p2-lightgbm-20261212-f4920db · results/ ghi p2-lightgbm-20261212-f4920db |
| P2: ngưỡng HIGH khớp results/ | ✅ | 0.2246 so với 0.2246 |
| P2: dự đoán đủ thẻ tin cậy | ✅ | HTTP 200 · p=0.12446 · LOW · p2-lightgbm-20261212-f4920db |
| P2: kiểm tra drift lô mới | ✅ | HTTP 200 |
| P3: đúng gói của lượt D | ✅ | đang chạy p3-xgboost-20261212-f4920db · results/ ghi p3-xgboost-20261212-f4920db |
| P3: ngưỡng HIGH khớp results/ | ✅ | 0.1916 so với 0.1916 |
| P3: dự đoán đủ thẻ tin cậy | ✅ | HTTP 200 · p=0.00762 · LOW · p3-xgboost-20261212-f4920db |
| P3: kiểm tra drift lô mới | ✅ | HTTP 200 |
| Hàng đợi review đọc được (khoá quản trị) | ✅ | HTTP 200 |

Bằng chứng đầy đủ: `evidence.json` cùng thư mục. Chỉ dùng ca demo, không có dữ liệu bệnh nhân thật.
