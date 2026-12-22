# Kịch bản demo HeartGuard AI (~15 phút)

Ba phần, mỗi phần chạy độc lập. Phần A và B dùng dữ liệu MIMIC-IV thật trên AWS, nhưng **chỉ hiển thị số tổng hợp**.
Phần C chạy hoàn toàn trên máy cá nhân với dữ liệu giả, dùng khi không có mạng hoặc AWS.

> Research prototype – not for clinical use. Không chiếu dòng dữ liệu bệnh nhân thật (DUA PhysioNet).

| Phần | Thời lượng | Chạy ở đâu | Chứng minh điều gì |
|---|---|---|---|
| A. Big Data | 5 phút | EC2 (`tools/demo_bigdata.sh`) | Spark xử lý 607 triệu dòng; pandas hết bộ nhớ; broadcast join; scale-up và scale-out |
| B. Ứng dụng web | 8 phút | `http://<ip-ec2>:8080` | Mô hình thật trả thẻ tin cậy; danh sách ưu tiên; đọc PDF; review có kiểm toán; giám sát drift |
| C. Dự phòng không AWS | 2 phút | Máy cá nhân | Toàn hệ thống chạy được với dữ liệu giả và gói mô hình DEMO |

---

## A. Demo Big Data (EC2, dữ liệu thật)

Chuẩn bị trước buổi demo:
1. Bật EC2.
2. Mở hai cửa sổ SSH. Cửa sổ thứ hai mở đường hầm tới Spark UI: `ssh -L 4040:localhost:4040 ubuntu@<ip-ec2>`.

```bash
cd ~/HeartGuard-AI
HG_BUCKET=<bucket> bash tools/demo_bigdata.sh 8
```

Script in 5 bước. Mỗi bước có tiêu đề để thuyết trình theo:

| Bước | Màn hình | Lời dẫn |
|---|---|---|
| 1. Quy mô | 10 bảng, **606.612.735 dòng**, 6,2 GB csv.gz → 3,5 GB Parquet | Dữ liệu không vừa cách xử lý một máy: pandas nạp riêng `labevents` (158 triệu dòng) trên máy 32 GB **bị hết bộ nhớ** sau 245 giây |
| 2. Phễu | `labevents` 158,4 triệu → 61,9 triệu → 20,3 triệu → **2,59 triệu** dòng (1,6%) | Lọc sớm theo 20 `itemid` + Parquet đẩy điều kiện xuống; join cửa sổ thời gian dùng `BroadcastHashJoin` (2 Exchange thay vì 4) |
| 3. Job thật | Spark `local[8]` chạy job đặc trưng P1 trên toàn bộ dữ liệu, khoảng 3–4 phút | Mở **http://localhost:4040**: tab Jobs/Stages (số task song song), SQL (DAG có `BroadcastHashJoin`), Executors |
| 4. Cổng chất lượng | **PASSED**: 73.768 dòng Gold, 3.588 ca dương | Kết quả khớp số đã kiểm chứng, nên pipeline tái lập được |
| 5. Mở rộng | Một máy: 1 → 8 core nhanh 3,51 lần. Cụm EMR: 1 → 2 node | Hiệu suất giảm khi thêm core trên một máy vì dùng chung băng thông S3 và đĩa; cụm nhiều máy chia được I/O |

Bảng Gold demo được ghi vào `gold/p1/_demo` và tự xoá ở cuối. Bản Gold chính không bị đụng tới.
Chạy lại phép đo trên cụm EMR: xem `deploy/emr/run_scaling.sh` (chi phí khoảng 1 USD, cụm tự tắt khi xong).

## B. Demo ứng dụng web (EC2, ba gói mô hình thật)

Mở `http://<ip-ec2>:8080`. Khoá quản trị lấy trên EC2: `grep ADMIN_TOKEN ~/hgweb/.env`. Không chiếu khoá này lên màn hình.

1. **Dự đoán một ca** (`/app/predict`).
   - Chọn P1, chọn một ca demo, bấm Dự đoán.
   - Chỉ vào các phần của thẻ tin cậy: xác suất đã hiệu chuẩn và vạch ngưỡng, độ lệch giữa 5 mô hình fold, mức tin cậy kèm lý do, 5 yếu tố SHAP, cờ review.
2. **Đọc phiếu xét nghiệm PDF**.
   - Tải `sample_data/phieu_xet_nghiem_demo.pdf`; form được điền sẵn, mỗi giá trị kèm dòng gốc trong PDF.
   - Nhấn mạnh việc quy đổi đơn vị: creatinine µmol/L → mg/dL.
3. **Danh sách ưu tiên** (`/app/worklist`).
   - Tải file mẫu CSV, sửa vài dòng, tải lên lại.
   - Chọn năng lực 20%. Trang hiện bằng chứng kiểm chứng trên tập test: P1 xem 20% số ca thì bắt được 69,6% số ca tử vong.
4. **Hàng đợi review** (`/admin/reviews`): nhận một ca, ghi quyết định, rồi xem `/admin/audit`. Nhật ký là chỉ-thêm, và CSDL chặn cả lệnh UPDATE/DELETE.
5. **Đánh giá** (`/admin/evaluation`, tab "Kiểm định V2"):
   - Conformal: phủ 90,0% / 89,8%.
   - Từng luật review: luật nào có tác dụng, luật nào không.
   - Holm/BH cho nhóm con.
   - SHAP ngược chiều: kiểm định H1/H2/H3.
6. **Giám sát** (`/admin/drift`).
   - Nhập kết cục bằng CSV. Hệ thống tính lại ROC-AUC và O/E, rồi đưa ra **việc cần làm**: huấn luyện lại, hiệu chỉnh lại, hay thu thập thêm kết cục.
   - Mỗi khuyến nghị kèm bằng chứng từ ba chiến lược bảo trì đã so ở lượt V2.
7. **Dữ liệu** (`/admin/data`): các lớp Bronze/Silver/Gold trên bucket thật, phễu, bảng speedup và hiệu suất.

Kiểm chứng toàn bộ ứng dụng trong một lệnh (17 kiểm tra), chạy trên EC2:
`set -a && . ./.env && set +a && python3 tools/verify_deploy.py --url http://localhost:8080`

## C. Dự phòng: chạy trên máy cá nhân, không cần AWS

```bash
pip install -r requirements.txt
make demo                 # gói mô hình DEMO cho P1/P2/P3 và nhật ký giám sát DEMO, từ dữ liệu giả
make api                  # http://localhost:8000/docs
make web                  # terminal khác: http://localhost:5173
make simulate-drift       # 6 lô ca giả lệch dần + kết cục → xem trang Giám sát drift
```

Mở thêm trang **Giám sát dữ liệu** (`/admin/observability`): bấm vào lô bị chặn để xem trụ cột vi phạm, nguyên nhân, tác động và cách khắc phục.

Giao diện gắn nhãn **DEMO** khi đang dùng gói mô hình tạo từ dữ liệu giả.

## Kiểm thử

| Lệnh | Phạm vi | Kết quả gần nhất |
|---|---|---|
| `make test` | Toàn bộ: Spark ETL, chống rò rỉ, ML, độ tin cậy, giám sát dữ liệu, API | 228/228 đạt (Windows, 22/12/2026); bản 213 test trước đó đạt trên Linux giống CI |
| `make test-fast` | Không cần Spark | Đạt |
| `make verify-deploy URL=…` | Ứng dụng đang chạy với gói thật | 17/17 đạt |

Trên Windows, `tests/conftest.py` tự xử lý đường dẫn có dấu và lỗi flush socket của PySpark. Ghi Parquet trên Windows vẫn cần `winutils.exe` của Hadoop, nên hãy chạy phần Spark trên Linux hoặc WSL.
