# Chạy HeartGuard AI trên dữ liệu thật mà không cần AWS

Dùng khi không vào được tài khoản AWS. Toàn bộ pipeline (Spark → Gold → mô hình → độ tin cậy → benchmark → mở test →
báo cáo) chạy trên **một máy Windows** của người có quyền PhysioNet, trong Ubuntu WSL. Mọi lệnh giống hệt khi chạy
trên EC2. Khác biệt duy nhất là biến `HG_DATA_ROOT`: các đường dẫn `s3://heartguard-mimic-group11/...` trở thành
`$HG_DATA_ROOT/...` (cùng cấu trúc `bronze/ silver/ processed/ gold/ splits/ model-artifacts/`).

> **DUA PhysioNet:** chỉ người có quyền truy cập được chạy và giữ dữ liệu. Ổ D: nên bật BitLocker. Không đồng bộ
> `D:\WSL` lên OneDrive/Google Drive. Chỉ thư mục `results/` (số liệu tổng hợp, ô dưới 10 ca đã che) được đẩy lên GitHub.

## Yêu cầu

| | Tối thiểu | Máy hiện tại |
|---|---|---|
| RAM | 16 GB (dành 12 GB cho WSL) | 32 GB, dành 24 GB |
| CPU | 4 nhân | 6 nhân |
| Ổ chứa WSL + dữ liệu | 60 GB trống | D: còn ~65 GB |
| Ổ C: | ~2 GB trống | **3,6 GB, cần dọn thêm** |

Chạy Spark trên Windows trực tiếp không được vì cần Java 17 và winutils, nên mọi thứ chạy trong WSL.
Ổ ảo của WSL được đặt trên D:.

## Các bước

```powershell
# 1. (PowerShell, một lần) cài Ubuntu "heartguard" trên D:\WSL, đặt RAM/CPU cho WSL
powershell -ExecutionPolicy Bypass -File "D:\Dự Án\HeartGuard-AI\tools\local\setup_wsl.ps1"
wsl -d heartguard
```

```bash
# 2. (trong Ubuntu, một lần) Java 17, Python 3.12 venv, thư viện; ghi HG_DATA_ROOT=~/hg-data vào ~/.bashrc
bash "/mnt/d/Dự Án/HeartGuard-AI/tools/local/bootstrap_wsl.sh"
exec bash
cd "/mnt/d/Dự Án/HeartGuard-AI"

# 3. Dữ liệu: tải 11 bảng (~10 GB) từ PhysioNet rồi kiểm SHA256, hoặc chép từ bản đã tải sẵn
bash tools/local/download_mimic.sh <username-physionet>
#    bash tools/local/download_mimic.sh --from /mnt/d/<thư-mục-mimic>/3.1

# 4. Chạy thử cả chuỗi trên dữ liệu GIẢ (~15 phút). Phải in "SẴN SÀNG" mới chạy thật
bash tools/local/smoke_test.sh

# 5. Chạy thật, qua đêm, trong tmux (đóng terminal vẫn chạy; xem lại: tmux attach -t hg)
tmux new -s hg
bash tools/run_batch.sh SABC
```

| Lượt | Việc | Ước lượng trên 6 nhân |
|---|---|---|
| S | Bronze csv.gz → Silver Parquet, cohort, nhãn P1/P2/P3 (trên EC2 các bước này đã có sẵn trên S3) | 1–2 giờ |
| A | Gold P1 v1.1 (đối chiếu đúng 73.768 dòng / 3.588 ca dương), Gold P2/P3, chia tập. **sha256 phải trùng bản đã khoá** | 1–2 giờ |
| B | LR / XGBoost / LightGBM (Optuna 50 lượt), độ tin cậy cho 3 bài, phân tích C6 | 3–6 giờ |
| C | Benchmark: phễu, strong/weak scaling 1/2/4/6 nhân, ablation, pandas | 3–5 giờ |
| D | **Sau buổi họp chốt mô hình**: mở test một lần, chép gói mô hình vào `$HG_DATA_ROOT/model-artifacts` | 1 giờ |
| R | Sinh lại bảng/hình báo cáo và số cho slide từ `results/` | 1 phút |

Log từng bước nằm ở `reports/runs/<RUN_ID>/`. Bước tạo dữ liệu lỗi sẽ dừng cả lượt; bước độc lập lỗi thì ghi lại và
chạy tiếp. Muốn chạy lại một lượt thì gõ lại đúng lượt đó, ví dụ `bash tools/run_batch.sh B`.

## Sau khi chạy

```bash
python tools/check_results.py --stage A    # rồi B, C — cổng kiểm tra; sai một mục là dừng
bash tools/publish_results.sh B            # đẩy results/ (chỉ số liệu tổng hợp) lên GitHub
# Họp chốt mô hình → bash tools/run_batch.sh D → bash tools/publish_results.sh D
bash tools/run_batch.sh R                  # bảng/hình báo cáo + slide_numbers.json
```

Trên Windows: `cd report; latexmk -xelatex main.tex` và `node report/slides/build_slides_short.js report/HeartGuard_AI_Nhom11.pptx`.

Phục vụ web bằng mô hình thật: gói đã nằm trong `artifacts/models/<task>/` của repo. Chạy `make api` / `make web`,
hoặc `make up` với `MODEL_SOURCE=local`.

## Khi có lỗi

| Hiện tượng | Xử lý |
|---|---|
| `split_p1 … khác bản đã khóa` | Gold khác bản chạy trên EC2. Xem `results/data/p1_dataset_v1_1.json` (số dòng/ca dương) trước khi đi tiếp. **Không** sửa sha256 trong `configs/splits.yaml` |
| `java.lang.OutOfMemoryError` | Giảm `HG_DRIVER_MEMORY` (mặc định 16g) cho vừa RAM của WSL, hoặc tăng `memory=` trong `%USERPROFILE%\.wslconfig` rồi `wsl --shutdown` |
| Ổ đầy | Dọn `$HG_DATA_ROOT/_spark-tmp` và `$HG_DATA_ROOT/gold/p1/_bench_*` |
| `bench_pandas` LỖI do hết RAM | Đây là kết quả mong đợi (pandas không nạp nổi labevents), được ghi vào `results/benchmark/pandas_full_load.json` |
