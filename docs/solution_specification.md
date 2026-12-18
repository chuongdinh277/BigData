# HeartGuard AI — Đặc tả giải pháp (Solution Specification)

**Đề tài:** Subject 4 — Trustworthy Heart Failure Risk Intelligence · Môn Big Data (INT3229) · Nhóm 11
**Phiên bản tài liệu:** 2.0 (14/12/2026, khớp trạng thái cuối của dự án: lượt V2, cụm EMR, ứng dụng triển khai trên EC2) · **Dữ liệu:** MIMIC-IV v3.1 (PhysioNet, DUA) · **Mã nguồn:** repo này, nhánh `main`

> Nguyên mẫu nghiên cứu, **không dùng cho quyết định lâm sàng**. Mọi số liệu trong tài liệu là số tổng hợp;
> ô có ít hơn 10 ca được che theo thoả thuận sử dụng dữ liệu (DUA) của PhysioNet.

Tài liệu theo đúng 8 nội dung đề yêu cầu: **Problem · Requirements · Architecture · Data flows · Algorithms ·
Interfaces · Deployment model · Evaluation plan**. Mỗi yêu cầu được truy vết tới mã nguồn và tới bằng chứng
(file kết quả) ở mục 2.3.

---

## 1. Problem

### 1.1 Bối cảnh

Suy tim (heart failure, HF) là nguyên nhân nhập viện hàng đầu ở người cao tuổi, có tỷ lệ tử vong trong viện và tái
nhập viện cao. Bệnh án điện tử (EHR) như MIMIC-IV chứa đủ tín hiệu để ước lượng nguy cơ sớm, nhưng một mô hình chỉ
"chính xác" là chưa đủ để bác sĩ tin dùng: xác suất phải **đúng mức** (hiệu chuẩn), phải **giải thích được** cho
từng bệnh nhân, phải **ổn định giữa các nhóm bệnh nhân**, phải **được giám sát khi dữ liệu thay đổi theo thời gian**,
và những ca máy không chắc chắn phải **được người xem lại**. Đề tài xây một hệ thống làm đủ các việc đó, trên một
pipeline dữ liệu phân tán đủ sức xử lý toàn bộ MIMIC-IV.

### 1.2 Ba bài toán dự đoán (PICOTS)

| | **P1 · Tử vong trong viện** | **P2 · Tái nhập viện 30 ngày** | **P3 · Tử vong 90 ngày sau xuất viện** |
|---|---|---|---|
| Quần thể (P) | Lượt nhập viện của người ≥ 18 tuổi có mã suy tim (ICD-9/10, mọi vị trí chẩn đoán), còn nằm viện ở giờ 24 | Như P1, sống đến lúc xuất viện, không chuyển viện / bỏ về / hospice | Như P1, sống đến lúc xuất viện, không hospice |
| Mốc dự đoán (T) | `admittime + 24h` | `dischtime` | `dischtime` |
| Dữ liệu đầu vào | Chỉ thông tin có **trước** mốc dự đoán | Toàn bộ lượt nằm viện đến lúc xuất viện | Như P2 |
| Kết cục (O) | Tử vong trong chính lượt nằm viện | Nhập viện lại ngoài kế hoạch trong 30 ngày | Tử vong (trong viện hoặc ngoài viện theo `dod`) trong 90 ngày |
| Cỡ mẫu | 73,768 lượt · 30,287 bệnh nhân | 72,666 lượt · 27,870 bệnh nhân | 75,285 lượt · 28,855 bệnh nhân |
| Ca dương | 3,588 (**4.86%**) | 17,796 (**24.49%**) | 7,571 (**10.06%**) |
| Số đặc trưng Gold | 114 | 146 | 146 |
| Ý nghĩa sử dụng (S) | Ưu tiên theo dõi sát / hội chẩn sớm | Lập kế hoạch xuất viện, hẹn tái khám | Thảo luận mục tiêu điều trị, chăm sóc giảm nhẹ |

Cohort: từ 546,028 lượt nhập viện (223,452 bệnh nhân) → 80,746 lượt / 31,423 bệnh nhân suy tim, ≥ 18 tuổi, thời
gian hợp lệ (phễu S0–S3 trong `results/data/verified_v1.json`). P1 loại 6,977 lượt đã ra viện trước giờ 24 và 417 ca
tử vong trước giờ 24 (không còn là bài toán dự báo).

### 1.3 Ngoài phạm vi

Dự đoán thời gian thực theo luồng; khuyến nghị điều trị; kiểm định ngoài (chỉ có một bệnh viện — BIDMC, Boston);
xác thực người dùng theo từng cá nhân (prototype chỉ có khoá quản trị chung).

---

## 2. Requirements

### 2.1 Yêu cầu chức năng (từ 7 objective của đề)

| Mã | Objective của đề | Yêu cầu cụ thể của hệ thống |
|---|---|---|
| R1 | Build a distributed feature-engineering pipeline for registry or EHR data | Pipeline PySpark Bronze → Silver → Gold trên S3 cho P1/P2/P3; xử lý toàn bộ `labevents` (≈ 2.4 GB nén) và `chartevents` (≈ 3.3 GB nén); chạy local[n], cụm standalone hoặc cụm Amazon EMR (YARN) mà không đổi mã |
| R2 | Train and compare suitable baseline prediction models | ≥ 3 họ mô hình (tuyến tính, cây tăng cường) + mốc sàn Dummy + thang điểm lâm sàng GWTG-HF / HOSPITAL / LACE; so sánh có kiểm định thống kê |
| R3 | Evaluate ROC-AUC, PR-AUC, F1, and calibration | Đủ 4 chỉ số + Brier, kèm CI 95% bootstrap theo bệnh nhân; hiệu chuẩn none/Platt/isotonic chọn bằng CV |
| R4 | Provide patient-level model explanations | SHAP cho từng dự đoán qua API và UI; kiểm chứng tính cộng, độ ổn định, độ trung thực, hợp lý lâm sàng |
| R5 | Detect data drift and model drift | PSI đặc trưng + điểm dự đoán, bộ phân loại miền, drift nhãn, đánh giá theo thời gian, drift hệ mã ICD-9→10; API kiểm tra lô mới |
| R6 | Assess performance consistency across relevant patient subgroups | ≥ 10 trục nhóm (kể cả nhóm giao nhau) với lý do lâm sàng/công bằng, chỉ số kèm CI, chênh lệch giữa nhóm |
| R7 | Introduce human review for high-risk or low-confidence predictions | Luật gắn cờ định nghĩa rõ, hàng đợi có vòng đời và nhật ký kiểm toán, chứng minh luật bắt đúng ca khó |

### 2.2 Yêu cầu phi chức năng

| Mã | Yêu cầu | Cách đáp ứng |
|---|---|---|
| N1 | **Không rò rỉ thông tin tương lai** | Cửa sổ thời gian theo mốc dự đoán; kiểm tra lineage từng giá trị đặc trưng (quality.py); hợp đồng cột cấm (`contracts/gold_schema_*.json`); Gold chỉ ghi khi PASSED |
| N2 | **Tái lập** | Seed 42; bản chia tập theo bệnh nhân khoá bằng sha256 (`configs/splits.yaml`); manifest Gold ghi commit, thời điểm, số dòng; log từng bước `reports/runs/<RUN_ID>/` |
| N3 | **Đánh giá trung thực** | CV 5 fold theo bệnh nhân trên train+validation; tập test 15% **mở đúng một lần** (`test_lock.json`) |
| N4 | **Quyền riêng tư** | Dữ liệu chỉ trên S3 riêng tư (Block Public Access, SSE-S3); repo không chứa dòng bệnh nhân; ô < 10 ca che; script đưa kết quả lên GitHub quét cột định danh |
| N5 | **Khả năng mở rộng** | Spark: đọc theo schema cố định, Parquet phân vùng, lọc trước join sau, broadcast join bảng nhỏ, AQE; benchmark strong/weak scaling trên một máy và scale-out trên cụm EMR |
| N6 | **Vận hành tiết kiệm** | Chạy theo lượt (A/B/C/D) có tự tắt EC2; cụm EMR tự kết thúc khi đo xong (ngân sách ≤ 10 USD); dừng EC2 sau mỗi buổi làm việc |
| N7 | **Truy vết dự đoán** | Mỗi dự đoán lưu phiên bản mô hình, thời điểm, đầu vào; gói mô hình kiểm SHA256 khi nạp |
| N8 | **Độ trễ API** | Dự đoán + SHAP một ca < 1 s trên CPU (mô hình nạp một lần khi khởi động) |

### 2.3 Truy vết yêu cầu → thành phần → bằng chứng

| Yêu cầu | Thành phần | Bằng chứng (sau khi chạy) |
|---|---|---|
| R1 | `data_spark/` (bronze_to_silver, cohort, labels, features, features_discharge, quality, pipeline_runner, scaling), `deploy/emr/`, `tools/demo_bigdata.sh` | `results/data/p1_dataset_v1_1.json`, `results/benchmark/scaling.{csv,md,png}`, `results/benchmark/plans/`, `results/benchmark/emr_scaling.csv` (hiện ở trang quản trị Dữ liệu) |
| R2 | `ml/models/`, `ml/baselines.py`, `ml/compare.py`, `ml/trust/run.py` | `results/models/comparison.md`, `results/trust/<task>/results.json` (`cv`, `model_comparison`, `baselines_dev`) |
| R3 | `trustworthy_ai/evaluation.py`, `calibration.py`, `utility.py` | `results.json` (`dev_metrics`, `calibration`, `thresholds`, `dca_dev`, `test`) + hình reliability, DCA |
| R4 | `trustworthy_ai/explain.py`, `POST /explain/{task}` | `results.json` (`shap`: top, fold_stability, deletion_curve, plausibility, example_cases) |
| R5 | `trustworthy_ai/drift.py`, `POST /drift/{task}` | `results.json` (`drift`, `temporal_validation`, `coding_drift`, `maintenance`, `explanation_drift`) |
| R6 | `trustworthy_ai/subgroup.py` | `results.json` (`subgroup_dev/test`, `fairness_dev/test`, `worst_group_dev`) |
| R7 | `trustworthy_ai/review.py`, `backend/app/routers/reviews.py`, `worklist.py`, `monitoring.py` | `results.json` (`review_dev`, `confidence_validation_dev`, `risk_coverage_dev`, `capacity_dev`); bảng `review_audit` |

---

## 3. Architecture

### 3.1 Kiến trúc logic (4 tầng)

```text
┌──────────────────────── Tầng dữ liệu (Spark, theo lô) ────────────────────────┐
│ Bronze csv.gz ─► Silver Parquet ─► Processed {cohort, labels} ─► Gold {p1,p2,p3} │
│                         kiểm tra chất lượng + lineage chống rò rỉ (cổng PASSED) │
└──────────────────────────────────────────┬──────────────────────────────────────┘
                                           ▼
┌──────────────────── Tầng học máy + độ tin cậy (Python, theo lô) ────────────────┐
│ chia tập theo bệnh nhân (khoá sha256) → CV 5 fold → chọn mô hình → hiệu chuẩn →  │
│ ngưỡng → SHAP → thiếu dữ liệu → nhóm con → drift → luật review → test (1 lần)    │
│ → gói mô hình (model, calibrator, fold models, drift reference, rules, SHA256SUMS)│
└──────────────────────────────────────────┬──────────────────────────────────────┘
                                           ▼
┌────────────────────────── Tầng phục vụ (FastAPI) ───────────────────────────────┐
│ registry nạp gói 1 lần ─► /predict /explain /validate /extract /worklist /drift  │
│                          /reviews /outcomes /monitoring /admin/*                 │
│ PostgreSQL: predictions, prediction_outcomes, reviews, review_audit              │
└──────────────────────────────────────────┬──────────────────────────────────────┘
                                           ▼
┌────────────────────── Tầng trình bày (React, nginx) ────────────────────────────┐
│ Cổng người dùng /app: Danh sách ưu tiên · Dự đoán · Giải thích · Kiểm tra đầu    │
│                       vào · Lịch sử                                              │
│ Cổng quản trị /admin (khoá): Tổng quan · Review · Dữ liệu · Mô hình · Đánh giá · │
│                              Drift · Kiểm toán · Hệ thống                         │
└──────────────────────────────────────────────────────────────────────────────────┘
```

Nguyên tắc thiết kế: tầng dưới không biết tầng trên; giữa các tầng chỉ trao đổi qua **hợp đồng dữ liệu**
(`contracts/gold_schema_*.json`, cấu trúc gói mô hình, `contracts/api_contract.md`). Thư viện `trustworthy_ai/`
dùng chung cho đánh giá offline và API, nên xác suất, ngưỡng, cờ review trên web giống hệt trong báo cáo.

### 3.2 Kiến trúc triển khai trên AWS

| Thành phần | Cấu hình |
|---|---|
| S3 bucket riêng của nhóm (mặc định `heartguard-mimic-group11`; đổi bằng `HG_BUCKET` khi chạy trên tài khoản AWS khác) | Riêng tư, Block Public Access, SSE-S3; tiền tố `bronze/ silver/ processed/ gold/ splits/ model-artifacts/ experiments/ reports/` |
| EC2 m5.2xlarge (8 vCPU, 32 GB, EBS ≥ 100 GB khuyến nghị) | Ubuntu, Java 17, Python 3.12, Spark 3.5.3 (PySpark), hadoop-aws 3.3.4 (s3a) |
| Cụm Spark standalone (tuỳ chọn) | `deploy/spark/cluster.sh` master/worker trong cùng VPC |
| Cụm Amazon EMR (đo scale-out) | `deploy/emr/run_scaling.sh`: m4.large, mỗi node một executor đọc S3 qua EMRFS; chạy 1 rồi 2 node; cụm tự kết thúc khi đo xong |
| Ứng dụng | Docker Compose: `db` (PostgreSQL 16), `api` (FastAPI), `web` (nginx + React) — cổng 8080 chỉ mở cho IP của nhóm |
| Quyền | IAM policy tối thiểu (`deploy/aws/iam-policy.json`): Bronze chỉ đọc, ghi các tiền tố còn lại |

### 3.3 Công nghệ và lý do chọn

| Công nghệ | Vì sao |
|---|---|
| Apache Spark 3.5 (PySpark) | `labevents` ≈ 158 triệu dòng, `chartevents` ≈ 433 triệu dòng: vượt RAM một máy với pandas; Spark đọc song song, đẩy điều kiện lọc xuống Parquet, broadcast join bảng cohort nhỏ |
| Parquet trên S3 | Lưu cột, nén, đọc chọn cột; tách lưu trữ khỏi tính toán (tắt EC2 không mất dữ liệu) |
| scikit-learn, XGBoost, LightGBM | Dữ liệu bảng 73k dòng × 114–146 cột: cây tăng cường là chuẩn mạnh nhất; hồi quy logistic là mốc dễ giải thích và khó bị vượt trên dữ liệu lâm sàng |
| SHAP (TreeSHAP / LinearSHAP) | Giải thích chính xác (không xấp xỉ) cho cây và mô hình tuyến tính, cộng đúng về log-odds |
| FastAPI + SQLAlchemy + PostgreSQL | API có kiểu dữ liệu, tự sinh OpenAPI; PostgreSQL cho nhật ký kiểm toán bền vững |
| React + TypeScript (Vite) | Giao diện dày thông tin, kiểu dữ liệu chặt khớp với API |

---

## 4. Data flows

### 4.1 Luồng dữ liệu (theo lô, Spark)

1. **Bronze** — sao chép nguyên bản MIMIC-IV v3.1 (csv.gz, 22 bảng hosp + 9 bảng icu, ≈ 10 GB nén) từ PhysioNet vào S3. Chỉ đọc.
2. **Silver** (`bronze_to_silver.py`) — đọc theo **schema cố định** (không suy luận kiểu), ép kiểu thời gian/số, ghi Parquet phân vùng.
3. **Cohort** (`cohort.py`) — lượt nhập viện có mã suy tim (`configs/hf_codes.yaml`, ICD-9 và ICD-10), tuổi ≥ 18, thời gian hợp lệ.
4. **Nhãn** (`labels.py`) — P1 tử vong trong viện sau giờ 24; P2 tái nhập ngoài kế hoạch ≤ 30 ngày (loại tử vong trong viện, chuyển viện/bỏ về/hospice, tử vong trong cửa sổ mà không tái nhập); P3 tử vong ≤ 90 ngày theo `deathtime`/`dod`. Kiểm tra chéo: 0 ca lệch giữa các nguồn.
5. **Đặc trưng P1** (`features.py`, mốc +24h) — nhân khẩu/nhập viện (6), tiền sử từ các lượt trước (16), 20 xét nghiệm × {first, min, max, last} + cờ thiếu (81), 7 sinh hiệu ICU (11), OMR gần nhất (cân nặng, BMI, huyết áp, eGFR). Cửa sổ xét nghiệm `[admittime − 6h, admittime + 24h]`, chỉ lấy phép đo có `storetime` ≤ mốc dự đoán.
   **Dataset v1.1** đọc các giá trị bị chặn của máy xét nghiệm (`"<0.01"`, `">60"`) thành số kèm cờ: troponin T trước đó mất 31.2% phép đo (24,073/77,209), eGFR OMR thiếu 99.9%.
6. **Đặc trưng P2/P3** (`features_discharge.py`, mốc xuất viện) — thêm xét nghiệm 48 giờ cuối, thời gian nằm viện, ICU trong lượt, thủ thuật/chẩn đoán của lượt (146 cột).
7. **Kiểm tra chất lượng** (`quality.py`) — khoá duy nhất, nhãn 0/1 không rỗng, không có cột cấm, khớp hợp đồng, `prediction_time` đúng, số dòng Gold khớp cohort, **lineage**: mỗi giá trị đặc trưng khác rỗng phải tìm được phép đo nguồn có thời gian hợp lệ (`uncovered_feature_values = 0`). FAILED thì **không ghi Gold**.
8. **Gold** — `s3://…/gold/<task>/<version>/` + `_manifest.json` (commit, số dòng, kết quả kiểm tra) + bản tổng hợp đã che ô nhỏ `results/data/<task>_dataset_<version>.json`.

### 4.2 Luồng huấn luyện và đánh giá (theo lô)

```text
Gold ─► split theo bệnh nhân 70/15/15 (seed 42, khoá sha256)
     ─► train+validation (dev) ─► CV 5 fold GroupKFold ─► dự đoán ngoài fold (OOF) cho mọi mô hình
     ─► chọn mô hình (PR-AUC CV + bootstrap ghép cặp) ─► chọn hiệu chuẩn (CV) ─► ngưỡng
     ─► SHAP · thiếu dữ liệu · nhóm con · drift · luật review   (tất cả trên OOF của dev)
     ─► họp nhóm chốt mô hình ─► MỞ TEST MỘT LẦN ─► gói mô hình + SHA256SUMS ─► S3 model-artifacts/
```

### 4.3 Luồng dự đoán (trực tuyến, từng ca)

```text
Form / JSON ─► POST /api/v1/predict/{task}
   ─► kiểm tra trường + khoảng sinh lý (input_quality)
   ─► mô hình cuối → xác suất thô → calibrator → xác suất đã hiệu chuẩn → mức LOW/MEDIUM/HIGH
   ─► 5 mô hình fold → độ lệch chuẩn (độ bất định)
   ─► SHAP top-k ─► luật review (7 lý do) ─► nếu gắn cờ: tạo ca PENDING trong hàng đợi
   ─► lưu predictions (+ phiên bản mô hình) ─► trả "thẻ tin cậy"
```

### 4.4 Luồng giám sát drift (theo lô, không cần nhãn ngay)

Lô ca mới ─► `POST /drift/{task}` ─► PSI từng đặc trưng và PSI điểm so với `drift_reference.json` trong gói ─► trạng
thái ỔN ĐỊNH / THEO DÕI / DRIFT. Khi nhãn về (P1 lúc ra viện, P2 sau 30 ngày, P3 sau 90 ngày) mới đo được drift mô
hình (PR-AUC, O/E) và quyết định chiến lược bảo trì (mục 5.6).

---

## 5. Algorithms

### 5.1 Chia tập và kiểm định

- Chia **theo bệnh nhân** (một bệnh nhân chỉ thuộc một tập) 70/15/15, seed 42 → không rò rỉ giữa các lượt nhập viện của cùng người. P1: train 51,631 lượt / validation 11,129 / test 11,008.
- CV 5 fold `GroupKFold` theo `subject_id` trên train+validation; mọi phân tích dùng dự đoán ngoài fold.
- Test mở **một lần** sau khi nhóm chốt mô hình; lần mở ghi `test_lock.json` (thời điểm, commit, mô hình).

### 5.2 Mô hình

| Mô hình | Tiền xử lý | Dò tham số |
|---|---|---|
| Dummy (tỷ lệ nền) | — | — |
| Logistic Regression (L1/L2) | median + cờ thiếu, chuẩn hoá, one-hot | Optuna TPE 50 lượt (C, penalty, class_weight) |
| XGBoost (hist) | median/mode, one-hot | Optuna 50 lượt (depth, lr, n_estimators, subsample, colsample, reg, `scale_pos_weight` ∈ {1, neg/pos}) |
| LightGBM | median/mode, one-hot | Optuna 50 lượt, ràng buộc `num_leaves ≤ 2^max_depth` |
| GWTG-HF (P1) | bảng điểm Peterson 2010 (đầy đủ trên ca có sinh hiệu; bản rút gọn không sinh hiệu) | — |
| HOSPITAL 5/7 biến, LACE xấp xỉ (P2) | bảng điểm Donzé 2013, van Walraven 2010 | — |

**Luật chọn đặt trước:** mô hình phức tạp hơn chỉ được chọn khi hơn mô hình đơn giản **có ý nghĩa thống kê** về
PR-AUC (CI 95% bootstrap ghép cặp theo bệnh nhân của ΔPR-AUC không chứa 0); nếu không, chọn mô hình đơn giản.

### 5.3 Hiệu chuẩn và ngưỡng

- So sánh **none / Platt / isotonic** bằng cross-fitting trên OOF; chọn theo Brier, kèm ECE, O/E, slope, intercept.
- Trọng số lớp làm xác suất lệch (Brier 0.039 → 0.08–0.16 ở GĐ4); hiệu chuẩn khôi phục xác suất đúng mức.
- Ngưỡng trên xác suất đã hiệu chuẩn: **HIGH** = ngưỡng tối đa F1; **MEDIUM** = ngưỡng lớn nhất vẫn bắt được ≥ 80% ca dương.

### 5.4 Giải thích

- TreeSHAP (cây) / LinearSHAP (LR) trên log-odds trước hiệu chuẩn; kiểm tra tính cộng `|base + ΣSHAP − logit(p)| < 1e-3`.
- Toàn cục: mean |SHAP|, gộp theo khái niệm (creatinine first/min/max/last/missing → "Creatinine").
- Ổn định: tương quan thứ hạng và Jaccard top-20 giữa 5 mô hình fold.
- Trung thực: deletion curve — che k yếu tố SHAP lớn nhất làm dự đoán thay đổi nhiều hơn che k yếu tố ngẫu nhiên.
- Hợp lý lâm sàng: chiều tác động của 10+ biến (tuổi, BUN, creatinine, natri, lactate, huyết áp, albumin, NT-proBNP, troponin, RDW…) so với y văn.
- Ba ca mẫu mỗi bài toán (TP, TN, dương bị bỏ sót) giải thích bằng mô hình fold không thấy ca đó.

### 5.5 Thiếu dữ liệu và nhóm con

- **Thiếu dữ liệu:** che theo ba cơ chế — ngẫu nhiên (MCAR) theo 5 kịch bản (xét nghiệm cơ bản, sinh hiệu, biomarker tim, OMR, toàn bộ), chỉ che giá trị xấu theo chiều y văn (MNAR), che 5 nhóm thông tin SHAP quan trọng nhất — ở nhiều mức, lặp lại; so 4 cách xử lý thiếu (median + cờ, median không cờ, NaN cho cây, MICE); đo suy giảm PR-AUC và O/E.
- **Phân tích độ nhạy C0–C6** theo giới hạn dữ liệu (ví dụ C2: suy tim đã biết từ lượt trước; C6: bỏ phép đo có `storetime` rỗng).
- **Nhóm con:** 13 trục (giới, tuổi, giai đoạn, ICU, suy tim chính/phụ, phiên bản ICD, loại nhập viện, có NT-proBNP, mức thiếu dữ liệu, chủng tộc, bảo hiểm, giới×tuổi, bảo hiểm×ICU). Mỗi nhóm: n, ca dương, ROC-AUC, PR-AUC + lift, O/E, ECE, độ nhạy, FPR, tỷ lệ gắn cờ — kèm CI bootstrap. Nhóm < 10 ca dương không tính chỉ số. Nhóm hiệu chuẩn kém nhất được phân tích nguyên nhân và thử hiệu chuẩn lại theo nhóm (cross-fit).

### 5.6 Drift

- **PSI** từng đặc trưng (giá trị thiếu là một bin), quy ước 0.10/0.25 **và** ngưỡng null bootstrap (phân vị 99% của PSI giữa hai nửa lô tham chiếu cùng cỡ mẫu) — tránh báo động giả do cỡ mẫu.
- **Bộ phân loại miền:** LightGBM phân biệt lô tham chiếu (2008–2010) với từng lô sau; AUC ≈ 0.5 là không drift; SHAP của nó chỉ ra đặc trưng trôi.
- **Drift nhãn:** tỷ lệ tử vong P1 tăng từ 3.79% (2008–2010) lên 8.01% (2020–2022).
- **Drift hệ mã:** chuyển ICD-9 → ICD-10 (10/2015) làm thay đổi tỷ lệ cờ bệnh nền `hx_*`.
- **Drift mô hình:** huấn luyện trên 2008–2013, đánh giá từng lô sau (PR-AUC, ROC-AUC, ECE, O/E).
- **Ba chiến lược bảo trì:** giữ nguyên / hiệu chỉnh lại intercept / huấn luyện lại — so O/E và PR-AUC theo lô.

### 5.7 Xem xét thủ công

| Lý do gắn cờ | Định nghĩa | Ưu tiên |
|---|---|---|
| HIGH_RISK | xác suất ≥ ngưỡng HIGH | 1 |
| NEAR_THRESHOLD | trong dải 75–100% ngưỡng HIGH | 2 |
| LOW_CONFIDENCE | độ lệch chuẩn giữa 5 mô hình fold > phân vị 90% của dev | 2 |
| HIGH_MISSINGNESS | tỷ lệ trường thiếu > phân vị 95% của dev | 2 |
| OUT_OF_DISTRIBUTION | ≥ 3 đặc trưng ngoài khoảng 0.5–99.5% của dev | 2 |
| OUT_OF_RANGE | giá trị ngoài khoảng sinh lý (`configs/feature_items.yaml`) | 3 |
| MISSING_KEY_LAB | thiếu creatinine / BUN / natri / hemoglobin / WBC | 3 |

Vòng đời: `PENDING → IN_REVIEW → REVIEWED | ESCALATED`; chuyển sai thứ tự trả 409; đóng ca phải có quyết định
(AGREE / DISAGREE / NEED_INFO); mỗi lần chuyển ghi một dòng `review_audit`. Chứng minh tác dụng: Brier/ECE của nhóm
bị gắn cờ "tin cậy thấp" so với nhóm còn lại; đường risk–coverage; số ca dương bắt được theo năng lực xem K% ca.

---

## 6. Interfaces

### 6.1 Giao diện dữ liệu

| Hợp đồng | Nội dung |
|---|---|
| `contracts/gold_schema_{p1,p2,p3}.json` | Cột định danh, nhãn, cột chỉ dùng phân nhóm, danh sách đặc trưng cho phép, cột cấm (chống rò rỉ) |
| `configs/splits.yaml` | Đường dẫn manifest + sha256 bản chia tập P1/P2/P3 |
| Gói mô hình `model-artifacts/<task>/<version>/` | `model.joblib`, `calibrator.joblib`, `fold_models.joblib`, `explainer_background.joblib`, `feature_schema.json`, `thresholds.json`, `review_rules.json`, `drift_reference.json`, `metrics.json`, `model_card.md`, `SHA256SUMS` |

### 6.2 API REST (`/api/v1`, OpenAPI tại `/docs`)

| Endpoint | Cổng | Chức năng |
|---|---|---|
| `GET /health` · `GET /tasks` | chung | Sức khoẻ, bài toán đang bật, phiên bản mô hình, ngưỡng |
| `GET /schema/{task}` · `GET /cases/{task}` | người dùng | Trường đầu vào (nhãn tiếng Việt, đơn vị, khoảng hợp lệ) · ca demo |
| `POST /predict/{task}` | người dùng | Xác suất đã hiệu chuẩn, mức nguy cơ, độ bất định, SHAP top-k, chất lượng đầu vào, cờ review |
| `POST /explain/{task}` · `POST /validate/{task}` | người dùng | Chỉ giải thích · chỉ kiểm tra đầu vào |
| `POST /extract/{task}` | người dùng | Đọc phiếu xét nghiệm PDF (lớp chữ, không dùng mô hình ngôn ngữ): nhận tên chỉ số Việt/Anh, quy đổi đơn vị SI, trả giá trị kèm dòng gốc để điền sẵn form |
| `GET /worklist/{task}/template` · `POST /worklist/{task}` | người dùng | Mẫu CSV · danh sách ưu tiên đầu ca: xếp hạng theo nguy cơ, chỉ ca trong năng lực xem vào hàng đợi review |
| `GET /predictions` · `GET /predictions/{id}` | người dùng | Lịch sử dự đoán |
| `GET /reports/{task}/{kind}` | chung | Báo cáo đánh giá: metrics, baselines, calibration, explain, robustness, subgroup, drift, review |
| `POST /drift/{task}` | quản trị | Kiểm tra drift một lô ca mới (không cần nhãn) |
| `PUT /predictions/{id}/outcome` · `POST /outcomes` · `POST /outcomes/{task}/csv` · `GET /monitoring/{task}` | quản trị 🔒 | Nhập kết cục thật (từng ca hoặc CSV) → ROC-AUC, O/E theo cửa sổ → khuyến nghị: giữ, hiệu chỉnh lại hay huấn luyện lại |
| `GET /reviews` · `GET/PATCH /reviews/{id}` · `GET /reviews/stats` | quản trị 🔒 | Hàng đợi và vòng đời review |
| `GET /admin/{whoami,data,models,system,audit}` | quản trị 🔒 | Số liệu pipeline, danh mục mô hình, khối lượng, nhật ký kiểm toán |

🔒 cần header `X-Admin-Token` khi máy chủ đặt `ADMIN_TOKEN`. Mã lỗi: 422 đầu vào sai, 404 không có, 409 chuyển trạng
thái sai, 401 thiếu khoá, 429 vượt giới hạn ghi (mặc định 120 lệnh ghi/phút mỗi IP), 503 bài toán chưa có gói mô hình.

### 6.3 Giao diện người dùng

- **Cổng người dùng `/app`:** **Danh sách ưu tiên** (tải CSV danh sách bệnh nhân, chọn năng lực xem, ví dụ 20% số ca → với P1 bắt 69,6% ca tử vong trên tập test); **đọc phiếu PDF** điền sẵn form; chọn bài toán, nhập ca hoặc chọn ca demo → **thẻ tin cậy** (xác suất đã hiệu chuẩn, mức nguy cơ, vạch ngưỡng, độ bất định, mức tin cậy kèm lý do, 5 yếu tố SHAP, trạng thái review, phiên bản mô hình); trang Giải thích, Kiểm tra đầu vào, Lịch sử.
- **Cổng quản trị `/admin`:** tổng quan 3 bài toán kèm **vòng giám sát** (kết cục thật → chỉ số theo cửa sổ → khuyến nghị), hàng đợi review, dữ liệu & pipeline, danh mục mô hình, đánh giá (chỉ số, so sánh ghép cặp, hiệu chuẩn, thiếu dữ liệu, nhóm con, review), drift, nhật ký kiểm toán, hệ thống.

### 6.4 Giao diện vận hành (CLI)

`make help` liệt kê mọi lệnh; `tools/demo_bigdata.sh` chạy demo Big Data trên dữ liệu thật (chỉ in số tổng hợp, Gold demo ghi ra thư mục tạm rồi xoá); `tools/verify_deploy.py` kiểm tra bản triển khai; `tools/run_batch.sh A|B|C|D|MODELS` chạy theo lượt có log; `tools/check_results.py
--stage <lượt>` là cổng kiểm tra; `tools/publish_results.sh <lượt>` đưa số liệu tổng hợp lên GitHub.

---

## 7. Deployment model

| Môi trường | Mục đích | Cách chạy |
|---|---|---|
| Máy cá nhân | Phát triển, test, demo với dữ liệu giả | `python tools/make_demo_bundles.py` → `make api` + `make web`; SQLite |
| EC2 (dữ liệu thật) | Pipeline Spark, huấn luyện, đánh giá, benchmark | `bash tools/run_batch.sh A` (dữ liệu) → `B` (mô hình + độ tin cậy) → `C` (benchmark) → họp → `D` (mở test + tải gói lên S3); `SHUTDOWN=1` tự tắt máy |
| EC2 (ứng dụng) | Phục vụ web + API | `cp .env.example .env` (POSTGRES_PASSWORD, ADMIN_TOKEN, MODEL_SOURCE=s3) → `make up`; cổng 8080 chỉ cho IP nhóm |
| Cụm Spark (tuỳ chọn) | Chứng minh chạy phân tán nhiều máy | `deploy/spark/cluster.sh master|worker`, `HG_SPARK_MASTER=spark://…:7077` |
| Cụm Amazon EMR | Đo scale-out nhiều máy | `deploy/emr/run_scaling.sh` (bootstrap `deploy/emr/bootstrap.sh`); cùng mã nguồn, chạy với `--master yarn`; kết quả `results/benchmark/emr_scaling.csv` |

Cập nhật mô hình: chạy lượt D tạo gói mới trên S3 → đặt `MODEL_VERSION_Px` trong `.env` → `make up`. API nạp gói
**một lần** khi khởi động và kiểm SHA256; bài nào không có gói thì tự tắt, các bài khác vẫn chạy. CI (GitHub Actions)
chạy ruff, pytest (có Java 17 cho Spark), build frontend và 2 Docker image ở mỗi lần đẩy code.

**Trạng thái triển khai (14/12/2026):** ứng dụng chạy trên EC2 với 3 gói mô hình thật từ S3; `tools/verify_deploy.py`
PASSED; Gold P1 tái tạo qua demo Big Data khớp 73.768 dòng, 3.588 ca dương. EC2 được dừng (không xoá) sau buổi chạy;
dữ liệu S3 và máy được giữ để chạy lại demo.

Bảo mật: không có access key trong mã; EC2 dùng IAM Role; S3 riêng tư; `.env` không commit; cổng DB không mở ra
ngoài; khoá quản trị cho cổng quản trị; không đưa dữ liệu thật vào công cụ AI trực tuyến.

---

## 8. Evaluation plan

### 8.1 Câu hỏi đánh giá và chỉ số

| Câu hỏi | Chỉ số chính | Phụ |
|---|---|---|
| Phân biệt được ca dương không? | **PR-AUC** (lớp dương hiếm) kèm **lift** = PR-AUC / tỷ lệ nền | ROC-AUC |
| Cảnh báo có dùng được không? | F1, độ nhạy, PPV tại ngưỡng HIGH | tỷ lệ cảnh báo, NNE = 1/PPV, Decision Curve (net benefit) |
| Xác suất có đúng mức không? | **O/E**, calibration slope/intercept, ECE | Brier, Brier skill, reliability diagram |
| Hơn công cụ đang dùng không? | Δ so với Dummy, GWTG-HF, HOSPITAL, LACE trên cùng tập con | độ phủ của thang điểm |
| Giải thích có đáng tin không? | sai số tính cộng, ổn định giữa fold, tỷ lệ deletion SHAP/ngẫu nhiên | hợp lý lâm sàng, 3 ca mẫu |
| Bền khi thiếu dữ liệu? | % giảm PR-AUC, ΔO/E theo mức che | phân tích độ nhạy C0–C6 |
| Đều giữa các nhóm? | chênh ROC-AUC, độ nhạy, FPR, O/E giữa nhóm | CI từng nhóm, nhóm kém nhất |
| Drift? | số đặc trưng PSI > ngưỡng null, AUC miền, PSI điểm, ΔPR-AUC, ΔO/E theo lô | drift ICD, drift SHAP, 3 chiến lược bảo trì |
| Review có tác dụng? | Brier/ECE nhóm cờ "tin cậy thấp" so với còn lại; % ca dương bắt được theo năng lực | risk–coverage |
| Pipeline có mở rộng được không? | Speedup S(n), hiệu suất E(n) (strong scaling), thời gian weak scaling | ablation AQE/broadcast, so pandas, phễu dữ liệu, physical plan |

### 8.2 Quy trình và cổng chất lượng

1. **Cổng A (dữ liệu):** Gold P1/P2/P3 đúng số dòng và số ca dương đã kiểm chứng, khoá duy nhất, kiểm tra chất lượng PASSED, sha256 split khớp.
2. **Cổng B (mô hình + độ tin cậy):** đủ khoá kết quả cho 3 bài; ROC-AUC < 0.95 (cao hơn thường là dấu hiệu rò rỉ); hiệu chuẩn O/E trong [0.8, 1.25]; SHAP cộng đúng.
3. **Họp chốt mô hình** theo luật đặt trước (mục 5.2), ghi quyết định.
4. **Cổng D (test):** mở test một lần, báo cáo chỉ số + CI 95% bootstrap theo bệnh nhân; không chỉnh gì sau khi mở.

### 8.3 Kết quả đã có (dữ liệu thật, Dataset v1.1, chạy 3/12/2026)

**Validation P1** (chưa mở test) — 9 cấu hình ở `results/models/comparison.md`; ba mô hình đã dò tham số:

| Mô hình (Optuna 50 lượt) | PR-AUC | ROC-AUC | F1 | Brier |
|---|---|---|---|---|
| XGBoost | 0.3222 | 0.8464 | 0.3616 | 0.0386 |
| LightGBM | 0.3199 | 0.8456 | 0.3664 | 0.0387 |
| Logistic Regression | 0.3019 | 0.8344 | 0.3446 | 0.0394 |
| Dummy (tỷ lệ nền) | 0.0483 | 0.5000 | — | — |

Trọng số lớp làm Brier tăng 2–4 lần (0,079–0,158) và PR-AUC giảm (XGBoost 0,322 → 0,220).

**Tập test, mở đúng một lần** (`results/trust/<task>/test_lock.json`):

| Bài | Mô hình chọn | PR-AUC [CI 95%] | ROC-AUC [CI 95%] | Brier | O/E |
|---|---|---|---|---|---|
| P1 | XGBoost | 0.344 [0.304, 0.388] | 0.856 [0.840, 0.871] | 0.0382 | 1.01 |
| P2 | LightGBM | 0.415 [0.385, 0.444] | 0.681 [0.667, 0.695] | 0.1709 | 1.02 |
| P3 | XGBoost | 0.353 [0.320, 0.387] | 0.802 [0.783, 0.817] | 0.0777 | 1.00 |

Kiểm định chéo ghép cặp (PR-AUC): P1 XGBoost − LightGBM = +0,0079 (CI không chứa 0); P2 LightGBM − XGBoost = −0,0002 (CI chứa 0);
P3 XGBoost − LightGBM = +0,0069.

**Big Data** (toàn cohort P1, job đặc trưng, trung vị):

| Phép đo | Kết quả |
|---|---|
| Quy mô | 606,6 triệu dòng xử lý; phễu `labevents` 158,37 → 61,94 → 20,27 → 2,59 triệu dòng (1,6% đi tới bước tạo đặc trưng) |
| Strong scaling, một máy | 679 s (1 core) → 391 s (2) → 250 s (4) → 193 s (8); speedup 3,51×, hiệu suất 44%; phần tuần tự ≈ 18% (Amdahl) |
| Weak scaling 2 → 8 core (25% → 100% dữ liệu) | 116 s → 192 s, hiệu suất 61% |
| Ablation (lượt V2, tắt broadcast thật cả gợi ý trong mã) | 198 s → 253 s (+28%); BroadcastHashJoin 2 Exchange so với SortMergeJoin 4 Exchange; tắt AQE không đổi (194 s) |
| pandas | Nạp toàn bộ `labevents`: bị hệ điều hành dừng vì hết bộ nhớ sau 245 s |
| Cụm EMR 1 → 2 node (m4.large) | 445 s → 269 s, speedup 1,65×, hiệu suất 83% |

Lần ablation đầu báo "không đổi" (194,6 / 194,0 / 194,1 s) là đo sai: mã vẫn gọi `F.broadcast` tường minh nên tắt
ngưỡng tự động không có tác dụng; phát hiện nhờ đọc physical plan, đã đo lại ở lượt V2.

**Độ tin cậy (lượt V2, P1, dự đoán ngoài fold):**

| Lớp | Kết quả chính |
|---|---|
| L1 dữ liệu | 31,2% phép đo troponin T và 99,9% eGFR bị đọc thành thiếu ở bản cũ; v1.1 khôi phục 24.073 phép đo |
| L2 rò rỉ | Cổng lineage FAILED một lần (29/11, eGFR ">60"), Gold không được ghi cho tới khi sửa |
| L4 hiệu chuẩn | O/E 1,02, slope 1,02, ECE 0,003; không cần hiệu chuẩn lại |
| L5 giải thích | Spearman giữa 5 fold 0,97, Jaccard 0,71; deletion 6,1× so với che ngẫu nhiên; 35/41 đặc trưng đúng chiều y văn |
| L6 nhóm con | ΔROC-AUC lớn nhất 0,11 (theo giai đoạn); nhóm kém nhất bảo hiểm Other × không ICU (n = 529): O/E 1,48 → 1,00 sau hiệu chuẩn lại theo nhóm |
| Thiếu dữ liệu | Che ngẫu nhiên toàn bộ: PR-AUC −48%; che phần tư giá trị xấu nhất: O/E 1,78 ("thiếu = ổn": ca thiếu xét nghiệm chính tử vong 2,5% so với 4,9% chung); P2 gần như không đổi (0,415 → 0,393); 4 cách xử lý thiếu chênh ≤ 0,005 PR-AUC |
| L7 drift | Tử vong P1 3,79% → 8,01% (2008–10 → 2020–22); AUC miền tới 0,99 nhưng ROC-AUC lô cuối vẫn 0,83; giữ nguyên mô hình cho O/E 1,26 ở lô cuối |
| L8 review | 51% ca bị gắn cờ, chứa 91% ca tử vong; xem 10% ca đầu bắt 55% ca tử vong; conformal phủ 90% / 90% ở hai lớp; OUT_OF_DISTRIBUTION không bắt ca khó ở cả 3 bài, LOW_CONFIDENCE không có tác dụng ở P1 |

### 8.4 Giới hạn đã biết

Một trung tâm (BIDMC), chưa kiểm định ngoài · cohort chọn bằng mã ICD lúc xuất viện (phân tích C2 kiểm tra ảnh
hưởng) · P2 chỉ thấy tái nhập cùng bệnh viện · `dod` ngoài viện phụ thuộc hồ sơ tiểu bang · sinh hiệu chỉ có ở ca ICU
(≈ 77% thiếu) · `anchor_year_group` là khoảng 3 năm nên lô thời gian chỉ gần đúng · thang điểm lâm sàng là bản xấp xỉ
· SHAP không phải quan hệ nhân quả · người duyệt ca là thành viên nhóm, chưa phải bác sĩ.
