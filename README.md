# HeartGuard AI — Trustworthy Heart Failure Risk Intelligence

Hệ thống dự đoán nguy cơ **đáng tin cậy** cho bệnh nhân suy tim trên MIMIC-IV v3.1: pipeline xử lý dữ liệu phân tán bằng Apache Spark trên AWS, ba bài toán dự đoán, và một lớp độ tin cậy bao quanh mô hình gồm hiệu chuẩn, giải thích SHAP từng bệnh nhân, độ nhạy với dữ liệu thiếu, nhất quán giữa các nhóm bệnh nhân, giám sát drift dữ liệu và drift mô hình, cùng quy trình xem xét thủ công có nhật ký kiểm toán.

> ⚠️ **Research prototype – not for clinical use.**
> ⚠️ Repo **không chứa dữ liệu MIMIC-IV**. Dữ liệu chỉ nằm trong bucket S3 riêng của nhóm (DUA PhysioNet). Không commit, không chia sẻ, không dán dữ liệu thật vào công cụ AI trực tuyến. Mọi số liệu trong `results/` là số **tổng hợp**; ô có ít hơn 10 ca được che.

Môn Big Data (INT3229) · Subject 4 · Nhóm 11: Đinh Văn Quốc Chưởng (trưởng nhóm), Tôn Thiện Khoẻ, Đặng Thái Hà, Bùi Anh Chiến, Đoàn Thái Hùng.

## Sản phẩm nộp

| Sản phẩm (theo đề) | Ở đâu |
|---|---|
| **Báo cáo IEEE** (hai cột, tiếng Việt, 36 trang, bảy chương theo cấu trúc của đề) | [`report/HeartGuard_AI_BaoCao_Nhom11.pdf`](report/HeartGuard_AI_BaoCao_Nhom11.pdf). Mã nguồn: `report/main.tex` + `report/sections/`; bảng và hình sinh từ `results/` bằng `python tools/build_report_assets.py`; biên dịch: `cd report && latexmk -xelatex main.tex` |
| **Slide** thuyết trình ~30 phút, 26 slide theo bảy chương của cấu trúc báo cáo | [`report/HeartGuard_AI_Nhom11.pptx`](report/HeartGuard_AI_Nhom11.pptx) (có ghi chú người nói); dựng lại: `node report/slides/build_slides.js report/HeartGuard_AI_Nhom11.pptx` |
| **Demo** (Big Data + ứng dụng web) | Kịch bản 15 phút: [`docs/DEMO.md`](docs/DEMO.md). Demo Big Data trên dữ liệu thật: `HG_BUCKET=<bucket> bash tools/demo_bigdata.sh` |
| **Solution specification** (8 mục: vấn đề, yêu cầu, kiến trúc, luồng dữ liệu, thuật toán, giao diện, triển khai, kế hoạch đánh giá) | [`docs/dac_ta_giai_phap/DacTaGiaiPhap_HeartGuardAI.pdf`](docs/dac_ta_giai_phap/DacTaGiaiPhap_HeartGuardAI.pdf) (LaTeX, sơ đồ C4, DFD, UML; biên dịch: `cd docs/dac_ta_giai_phap && xelatex main && bibtex main && xelatex main && xelatex main`) · bản rút gọn: [`docs/solution_specification.md`](docs/solution_specification.md) · quyết định chọn mô hình: [`docs/model_selection_decision.md`](docs/model_selection_decision.md) |
| Experimental prototype | Mã nguồn repo này (pipeline Spark, mô hình, lớp độ tin cậy, **module quan sát dữ liệu `observability/`**, API, web hai cổng); kết quả thật trong `results/`, kết quả giám sát dữ liệu (dữ liệu giả) trong `results/observability/` |
| `README.md` (build, deployment, configuration, operation, usage) | File này, mục 4–8 |

Tài liệu phụ trong `docs/`: bản tự đánh giá
dự án (`docs/danh_gia_du_an.md`), tài liệu phân vai (`docs/phan_vai/`).

## Kết quả chính (dữ liệu thật MIMIC-IV v3.1, Dataset v1.1)

Tập test 15% theo bệnh nhân, **mở đúng một lần** sau khi chốt mô hình theo luật đặt trước (`results/trust/<task>/test_lock.json`):

| Bài | Mô hình | PR-AUC [CI 95%] | ROC-AUC [CI 95%] | Brier | O/E |
|---|---|---|---|---|---|
| P1 tử vong trong viện | XGBoost | 0.344 [0.304, 0.388] | 0.856 [0.840, 0.871] | 0.038 | 1.01 |
| P2 tái nhập viện 30 ngày | LightGBM | 0.415 [0.385, 0.444] | 0.681 [0.667, 0.695] | 0.171 | 1.02 |
| P3 tử vong 90 ngày | XGBoost | 0.353 [0.320, 0.387] | 0.802 [0.783, 0.817] | 0.078 | 1.00 |

- **Hơn thang điểm lâm sàng** trên cùng tập con: P1 PR-AUC 0.365 so với GWTG-HF 0.189; P2 0.431 so với HOSPITAL 0.365.
- **Tám lớp kiểm chứng**, mỗi lớp bắt một lỗi ẩn mà AUC không thấy; năm lỗi đã xảy ra thật trong dự án: giá trị xét nghiệm bị chặn đọc thành thiếu (31,2% troponin T), lineage lệch bị cổng chất lượng chặn, chênh lệch mô hình nhỏ hơn độ nhiễu, trọng số lớp làm Brier tăng 2–4 lần, tỷ lệ tử vong trôi 3,79% → 8,01%.
- **Big Data**: lọc 158.374.764 dòng `labevents` còn 2.588.878 phép đo trong cửa sổ P1; strong scaling 679 s → 193 s (1 → 8 core); pandas nạp toàn bộ `labevents` bị hết bộ nhớ.
- Cổng kiểm tra `tools/check_results.py` A–D đều ĐẠT khi chạy trên EC2; chạy lại trên kho mã, cổng B báo "test đã mở" là đúng vì lượt D chạy sau lượt B.

---

## 1. Bài toán

| | P1 · Tử vong trong viện | P2 · Tái nhập viện 30 ngày | P3 · Tử vong 90 ngày sau xuất viện |
|---|---|---|---|
| Mốc dự đoán | `admittime + 24h` | `dischtime` | `dischtime` |
| Lượt nhập viện | 73,768 | 72,666 | 75,285 |
| Bệnh nhân | 30,287 | 27,870 | 28,855 |
| Tỷ lệ dương | 4.86% (3,588) | 24.49% (17,796) | 10.06% (7,571) |
| Đặc trưng (Gold) | 114 | 146 | 146 |

Cohort: 80,746 lượt nhập viện, 31,423 bệnh nhân ≥ 18 tuổi có mã suy tim (từ 546,028 lượt nhập viện của MIMIC-IV). Chi tiết phễu, nhãn, cách chia tập: `results/data/verified_v1.json`.

**Truy vết yêu cầu đề → thành phần hệ thống**

| Yêu cầu Subject 4 | Thành phần | Bằng chứng |
|---|---|---|
| Distributed feature-engineering pipeline | `data_spark/` (Bronze → Silver → Gold, PySpark trên S3) | `results/data/`, `results/benchmark/` |
| Train and compare suitable baselines | `ml/models/`, `ml/baselines.py`, `ml/trust/run.py` | CV 5 fold theo bệnh nhân, bootstrap ghép cặp, mốc GWTG-HF / HOSPITAL / LACE |
| ROC-AUC, PR-AUC, F1, calibration | `trustworthy_ai/evaluation.py`, `calibration.py`, `utility.py` | CI 95% theo bệnh nhân, O/E, slope, ECE, Decision Curve |
| Patient-level explanations | `trustworthy_ai/explain.py`, `POST /explain/{task}` | TreeSHAP, độ ổn định, deletion curve, hợp lý lâm sàng |
| Missing-data sensitivity | `trustworthy_ai/robustness.py` | Đường suy giảm PR-AUC và O/E theo 5 kịch bản che |
| Subgroup consistency | `trustworthy_ai/subgroup.py` | 13 trục (kể cả giao nhau), CI, recall/FPR gap |
| Data drift + model drift | `trustworthy_ai/drift.py`, `POST /drift/{task}` | PSI + ngưỡng null, bộ phân loại miền, drift ICD-9→10, 3 chiến lược bảo trì |
| Human review (high-risk / low-confidence) | `trustworthy_ai/review.py`, `backend/app/routers/reviews.py` | 7 lý do gắn cờ, vòng đời + nhật ký, risk–coverage |
| Data observability: freshness, volume, distribution, schema, lineage, pipeline health, Data SLO; phát hiện, ước tính tác động, đề xuất khắc phục; MTTD, MTTDiag, khả năng mở rộng | `observability/`, `configs/data_slos.yaml`, `tools/observability_bench.py` | 170 sự cố gài vào Gold giả: phát hiện 99,4%, chẩn đoán đúng 99,4%, MTTDiag 0,10 s, báo giả 0,2% (mục 8) |

## 2. Kiến trúc

```text
 PhysioNet MIMIC-IV 3.1
        │ aws s3 sync (một lần)
        ▼
 S3 heartguard-mimic-group11 ───────────────────────────────────────────────────────────┐
  bronze/ (csv.gz, 10 GB) ─► silver/ (Parquet) ─► processed/{cohort,labels} ─► gold/{p1,p2,p3}/<ver>/ │
        ▲  Spark trên EC2 (local[n] hoặc cụm standalone: deploy/spark/cluster.sh)       │
        │                                                                                ▼
        │                                               ml/ + trustworthy_ai/ (huấn luyện, độ tin cậy)
        │                                                    │ gói mô hình + SHA256SUMS
        │                                                    ▼
        └────────────────────────────── model-artifacts/<task>/<version>/ ── nạp 1 lần ─► FastAPI
                                                                                          │
                                         React (nginx) ◄──────────── /api/v1 ─────────────┤
                                                                     PostgreSQL ◄─────────┘
                                                        (dự đoán, hàng đợi review, nhật ký)
```

## 3. Cấu trúc thư mục

```text
configs/            data.yaml · hf_codes.yaml · feature_items.yaml · splits.yaml (bản chia tập đã khóa)
contracts/          gold_schema_{p1,p2,p3}.json (hợp đồng cột Gold) · api_contract.md
data_spark/         Pipeline Spark
  common/             session.py (SparkSession, S3A, cụm) · io.py (đọc bảng theo schema cố định)
  bronze_to_silver.py csv.gz → Parquet đã ép kiểu, phân vùng
  cohort.py · labels.py              cohort suy tim; nhãn P1/P2/P3
  features.py · features_discharge.py đặc trưng mốc +24h (P1) và mốc xuất viện (P2/P3)
  quality.py · quality_discharge.py  kiểm tra chất lượng + rò rỉ thời gian; FAILED thì không ghi Gold
  pipeline_runner.py                 điều phối các bước, manifest + báo cáo
  scaling.py · benchmark.py          benchmark khả năng mở rộng (strong/weak scaling, ablation, pandas)
ml/                 Học máy
  common/             chia tập theo bệnh nhân, chỉ số, khung chạy chung
  models/             logistic.py · xgboost_model.py · lightgbm_model.py · random_forest.py
  baselines.py        Dummy + GWTG-HF / HOSPITAL / LACE (xấp xỉ)
  compare.py          bảng so sánh kết quả GĐ4
  trust/run.py        CV, hiệu chuẩn, SHAP, thiếu dữ liệu, nhóm phụ, drift, review, mở test 1 lần, đóng gói
  trust/report.py     báo cáo Markdown + 15 hình
trustworthy_ai/     Thư viện độ tin cậy dùng chung cho đánh giá offline và API
observability/      Quan sát dữ liệu: contract (nguồn gốc cột) · profile (hồ sơ lô, pandas/Spark) · monitor (SLO 6 trụ cột)
                      diagnose (nguyên nhân, tầng lỗi, tác động, khắc phục) · incidents (MTTD, MTTDiag) · simulate (gài sự cố)
backend/app/        FastAPI: main · config · db (SQLAlchemy) · registry (nạp gói) · ratelimit · pdf_extract
                      routers/{predict,reviews,system,admin,monitoring,worklist}
frontend/           React + TypeScript (Vite) · nginx.conf · Dockerfile
deploy/             docker-compose.yml · spark/{cluster.sh,spark-defaults.conf} · emr/{bootstrap.sh,run_scaling.sh}
                    ec2/{bootstrap.sh,ec2.sh} · aws/iam-policy.json
notebooks/          01–09: mỗi phần một notebook để chạy và đọc số liệu
results/            Số liệu tổng hợp được commit: data/ · models/ (GĐ4) · trust/<task>/ · benchmark/ · observability/ (dữ liệu giả)
tools/              Dữ liệu giả, gói mô hình demo, demo Big Data (demo_bigdata.sh), kiểm chứng triển khai, sinh bảng báo cáo
tests/              pytest: Spark ETL, chống rò rỉ, ML, độ tin cậy, API
report/             Báo cáo IEEE (main.tex, sections/, PDF) và slide (PPTX + slides/build_slides.js)
docs/               DEMO.md (kịch bản demo) · đặc tả giải pháp · báo cáo chi tiết · tự đánh giá · phân vai
Makefile            Mọi lệnh vận hành (`make help`)
```

---

## 4. Build

**Yêu cầu:** Python 3.12 (Spark 3.5 hỗ trợ 3.8–3.12), Java 17 (cho PySpark), Node.js 20, Docker + Compose plugin, GNU make. Trên EC2 Ubuntu, `deploy/ec2/bootstrap.sh` cài toàn bộ.

```bash
git clone https://github.com/chuongdinh277/BigData.git HeartGuard-AI && cd HeartGuard-AI
python3.12 -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt                       # pipeline + ML + API + test + Jupyter
cd frontend && npm ci && npm run build && cd ..           # typecheck + build giao diện
docker build -f backend/Dockerfile -t heartguard-api .    # image API (chỉ phục vụ, không Spark)
docker build -t heartguard-web frontend                   # image web (nginx)
make test                                                 # toàn bộ test (cần Java 17)
```

| File | Dùng khi |
|---|---|
| `requirements.txt` | Pipeline Spark + ML + API + test |
| `requirements-api.txt` | Container API (không Spark, không Optuna) |
| `requirements-dev.txt` | Thêm Jupyter để chạy `notebooks/` |

> Windows: đặt `PYTHONUTF8=1` để in tiếng Việt ra console. Phần Spark nên chạy trên Linux/EC2 (Spark 3.5 trên Windows cần thêm winutils và Java 17).

## 5. Deployment

### 5.1 Hạ tầng AWS

| Thành phần | Cấu hình |
|---|---|
| S3 `heartguard-mimic-group11` (us-east-1) | Riêng tư, Block Public Access, mã hóa SSE-S3; Bronze chỉ đọc |
| EC2 (khuyến nghị m5.2xlarge, 8 vCPU / 32 GB, EBS ≥ 100 GB) | Ubuntu 22.04/24.04; IAM Role theo `deploy/aws/iam-policy.json` (không access key trên máy) |
| Security Group | Chỉ mở 22 (SSH), 8080 (web) cho IP của nhóm; 7077/8081 chỉ trong VPC khi chạy cụm |
| Chi phí | AWS Budget alert; tắt EC2 ngay khi xong việc (`deploy/ec2/ec2.sh stop`) |

```bash
bash deploy/ec2/bootstrap.sh          # một lần trên EC2 mới: Java 17, Python 3.12, Docker, repo, venv
make check-aws                        # xác nhận IAM Role đọc được bucket
```

### 5.2 Cụm Spark standalone (tùy chọn, nhiều máy)

```bash
deploy/spark/cluster.sh master                                    # trên máy master
deploy/spark/cluster.sh worker spark://<ip-private-master>:7077 4 12g   # trên mỗi worker (cùng VPC, cùng IAM Role)
export HG_SPARK_MASTER=spark://<ip-private-master>:7077
export HG_SPARK_CONF="spark.executor.memory=10g,spark.executor.cores=3"
make etl TASK=p1                                                  # job chạy trên cụm
```

Cấu hình gợi ý cho từng tham số (bộ nhớ executor, số partition shuffle, AQE, skew join, event log): `deploy/spark/spark-defaults.conf`.

**Cụm Amazon EMR (YARN).** `deploy/emr/run_scaling.sh` đo cùng job đặc trưng P1 trên 1 và 2 node core; cụm tự tắt khi
bước đo xong hoặc lỗi. Lệnh tạo cụm và cách tính chi phí ở đầu file. Kết quả: `results/benchmark/emr_scaling.csv`.

### 5.3 Ứng dụng (PostgreSQL + FastAPI + React)

```bash
cp .env.example .env                  # đặt POSTGRES_PASSWORD, ADMIN_TOKEN, MODEL_SOURCE=s3
make up                               # = docker compose -f deploy/docker-compose.yml --env-file .env up -d --build
# mở http://<EC2-public-IP>:8080 · tài liệu API: http://<ip>:8080/api/v1/... (OpenAPI ở /docs khi chạy dev)
make logs | make down
```

API nạp gói mô hình **một lần** khi khởi động: `MODEL_SOURCE=s3` tải `model-artifacts/<task>/<version>/` bằng IAM Role rồi kiểm SHA256. Bài toán nào chưa có gói thì tự tắt; các bài khác vẫn chạy.

### 5.4 Chạy trên máy cá nhân, không cần AWS

Khi không có AWS, người có quyền PhysioNet chạy toàn bộ trên Windows + WSL Ubuntu, với dữ liệu ở thư mục cục bộ.
Đặt `HG_DATA_ROOT`, mọi đường dẫn `s3://<bucket>/…` sẽ thành `$HG_DATA_ROOT/…`. Chạy theo lượt như trên EC2, thêm
lượt `S` (Bronze → Silver, cohort, nhãn) ở đầu, và lượt A đối chiếu sha256 của cả 3 bản chia tập với bản đã khoá.
Hướng dẫn đầy đủ: [`tools/local/README.md`](tools/local/README.md).

```bash
bash tools/local/smoke_test.sh          # thử cả chuỗi trên MIMIC giả (~15 phút)
bash tools/run_batch.sh SABC            # chạy thật, qua đêm (trong tmux)
```

## 6. Configuration

| Nơi | Nội dung |
|---|---|
| `.env` (từ `.env.example`) | Spark (`HG_SPARK_MASTER`, `HG_DRIVER_MEMORY`, `HG_SHUFFLE_PARTITIONS`, `HG_SPARK_CONF`, `HG_EVENT_LOG`), bài toán (`HG_TASK`), ứng dụng (`POSTGRES_PASSWORD`, `MODEL_SOURCE`, `MODEL_S3_PREFIX`, `MODEL_VERSION_P1..P3`, `TASKS`, `WEB_PORT`) |
| `configs/data.yaml` | Đường dẫn S3 từng lớp, mốc dự đoán (24h, 30 ngày, 90 ngày), cửa sổ xét nghiệm (−6h), ngưỡng che ô nhỏ (10) |
| `configs/hf_codes.yaml` | Mã ICD-9/10 xác định suy tim và 8 bệnh nền |
| `configs/feature_items.yaml` | itemid, đơn vị chủ đạo và khoảng sinh lý của 20 xét nghiệm, 7 sinh hiệu |
| `configs/splits.yaml` | sha256 bản chia tập đã khóa; mọi thí nghiệm kiểm tra khi nạp |
| `contracts/gold_schema_*.json` | Cột Gold được phép, cột cấm (chống rò rỉ), nhãn, cột chỉ dùng phân nhóm |
| `configs/data_slos.yaml` | Data SLO của sáu trụ cột (độ tươi mới, khối lượng, lược đồ, phân phối, nguồn gốc, pipeline), chu kỳ lô, cửa sổ trượt, ngưỡng PSI null |
| `deploy/spark/spark-defaults.conf` | Tham số Spark khuyến nghị cho EC2 |

## 7. Operation

Toàn bộ thao tác đi qua `make` (`make help` để xem danh sách). Thứ tự chạy trên EC2 với dữ liệu thật:

| # | Lệnh | Làm gì | Đầu ra |
|---|---|---|---|
| 1 | `make silver` | Bronze csv.gz → Silver Parquet (một lần) | `s3://…/silver/` |
| 2 | `make feasibility` | Đếm số dòng, dung lượng từng bảng | `reports/stage1/` |
| 3 | `make etl TASK=p1 VERSION=v1_1` | Cohort → nhãn → đặc trưng → kiểm tra chất lượng → Gold | `s3://…/gold/p1/v1_1/`, `results/data/` |
| 4 | `make etl TASK=p2` · `make etl TASK=p3` | Gold mốc xuất viện | `s3://…/gold/{p2,p3}/` |
| 5 | `make split TASK=p2` (và p3) | Chia tập theo bệnh nhân; ghi sha256 vào `configs/splits.yaml` | `s3://…/splits/` |
| 6 | `make bench` | Phễu dữ liệu, pandas vs Spark, strong/weak scaling, ablation | `results/benchmark/` |
| 7 | `make trust TASK=p1` (p2, p3) | CV, mốc lâm sàng, hiệu chuẩn, SHAP, thiếu dữ liệu, nhóm phụ, drift, review — **test còn đóng** | `results/trust/<task>/report.md`, `results.json`, `figures/` |
| 8 | Họp nhóm chốt mô hình (ghi decision log) | Theo luật đặt trước: tree không hơn LR có ý nghĩa thì chọn LR | — |
| 9 | `make open-test TASK=p1` | Mở test **một lần**, tải gói lên S3 | `results/trust/<task>/test_lock.json`, `s3://…/model-artifacts/` |
| 10 | `make up` | Triển khai ứng dụng | http://<ip>:8080 |
| 11 | `make verify-deploy` | Kiểm chứng web chạy **đúng gói thật** của lượt D (không phải gói demo, MODEL_SOURCE=s3, phiên bản và ngưỡng khớp `results/`), thử dự đoán, drift, review | `results/deploy_check/<thời điểm>/summary.md` |
| 12 | Ghi kết cục thật khi biết (trang Lịch sử hoặc `POST /outcomes`), xem **Giám sát drift** | Drift dữ liệu đo ngay trên dự đoán đã phục vụ; drift mô hình đo khi có kết cục | `GET /monitoring/{task}` |
| 13 | `deploy/ec2/ec2.sh stop` | Tắt máy, kiểm tra EBS/Elastic IP | — |

Nguyên tắc vận hành:
- **Tập test chỉ mở một lần**. Lần mở được ghi vào `test_lock.json`; mở lại phải dùng `--force-reopen-test` và việc này cũng được ghi lại.
- Gold chỉ được ghi khi kiểm tra chất lượng và rò rỉ **PASSED**. P2/P3 kiểm tra trước khi ghi; P1 ghi bản tạm `gold/p1/<version>_staging`, chỉ được chuyển thành `gold/p1/<version>` khi PASSED (bản FAILED nằm lại ở chỗ tạm, Gold cũ không bị đụng).
- Chỉ người vận hành (Chưởng) chạy trên EC2, theo lượt: `bash tools/run_batch.sh A|B|C|D|MODELS` (log từng bước trong `reports/runs/<RUN_ID>/`, `SHUTDOWN=1` để tự tắt máy). Chạy trong `tmux`.
- **Lượt V2 (bản vá sau đánh giá nội bộ):** `bash tools/run_batch.sh V2` đo lại weak scaling trên dữ liệu đầu vào đã lấy mẫu và ablation tắt broadcast thật, chạy lại đánh giá độ tin cậy 3 bài (giải thích đặc trưng ngược chiều, ràng buộc đơn điệu, MNAR/top-5 SHAP, so sánh cách xử lý thiếu, Holm/BH cho nhóm phụ, drift do cách ghi dữ liệu, conformal, hàng đợi theo năng lực), rồi mở test **bổ sung** với `--addendum`. Mô hình lấy từ `test_lock.json` của lần mở đầu; PR-AUC test phải tái tạo đúng số cũ (lệch ≤ 0,005, `check_results --stage D` kiểm tra), và lần mở được ghi vào khoá là `addendum`. Sau đó tự sinh lại bảng báo cáo (lượt R).
- Sau mỗi lượt: `bash tools/publish_results.sh <lượt>` chạy cổng kiểm tra, quét cột định danh bệnh nhân, rồi đẩy `results/` (chỉ số liệu tổng hợp) lên GitHub cho cả nhóm.
- Muốn cập nhật mô hình đang phục vụ: đặt `MODEL_VERSION_Px` trong `.env` rồi `make up`.

## 8. Usage

**Chạy toàn hệ thống trên máy cá nhân, không cần AWS (dữ liệu giả):**

```bash
python tools/make_demo_bundles.py      # dữ liệu giả → huấn luyện → gói mô hình demo P1/P2/P3 + báo cáo
make api                               # http://localhost:8000/docs
make web                               # http://localhost:5173
```

**Giao diện web: hai cổng** (`http://<ip>:8080`)

| Cổng | Người dùng | Trang |
|---|---|---|
| `/app` · Người dùng | Nhân viên y tế | Dự đoán (thẻ tin cậy: xác suất đã hiệu chuẩn, mức nguy cơ, SHAP, độ tin cậy) · Giải thích · Kiểm tra đầu vào · Lịch sử |
| `/admin` · Quản trị 🔒 | Nhóm vận hành, người duyệt ca | Tổng quan · Hàng đợi review · Dữ liệu & pipeline · Danh mục mô hình · Đánh giá (chỉ số, so sánh ghép cặp, hiệu chuẩn, thiếu dữ liệu, nhóm con, review) · Drift · Nhật ký kiểm toán · Hệ thống |

🔒 = cần header `X-Admin-Token` bằng `ADMIN_TOKEN` trong `.env` (cổng quản trị hỏi khoá khi vào). Để trống `ADMIN_TOKEN` chỉ khi chạy trên máy cá nhân; giao diện sẽ cảnh báo. Đặt thêm `REVIEWER_TOKENS=ten:khoa,...` để mỗi người duyệt có khoá riêng: nhật ký review ghi tên đã xác thực (khoá chung thì tên được đánh dấu `[tự khai]`), và bảng `review_audit` bị trigger CSDL chặn sửa/xóa. Đây vẫn là kiểm soát truy cập tối thiểu cho nguyên mẫu, chưa phải đăng nhập SSO.

**API chính** (`/api/v1`, đầy đủ ở `/docs`):

| Endpoint | Chức năng |
|---|---|
| `GET /tasks` · `GET /health` | Bài toán đang bật, phiên bản mô hình, sức khỏe |
| `GET /schema/{task}` · `GET /cases/{task}` | Trường đầu vào (tên dễ hiểu, đơn vị, khoảng hợp lệ) · ca demo |
| `POST /predict/{task}` | Xác suất đã hiệu chuẩn, mức nguy cơ, SHAP top-k, chất lượng đầu vào, cờ review (tự tạo ca trong hàng đợi) |
| `POST /explain/{task}` · `POST /validate/{task}` | Chỉ giải thích · chỉ kiểm tra đầu vào |
| `POST /extract/{task}` | Đọc phiếu xét nghiệm PDF → điền sẵn form (người dùng kiểm tra rồi mới dự đoán). PDF mẫu giả: `python tools/make_demo_pdf.py` |
| `GET /worklist/{task}/template`, `POST /worklist/{task}?capacity=0.10&save=true` | Danh sách ưu tiên hằng ngày: tải CSV nhiều bệnh nhân → chấm cả lô, xếp theo thứ tự đã kiểm chứng trên test, chỉ đưa K ca trong năng lực vào hàng đợi review |
| `POST /outcomes/{task}/csv` (quản trị) | Nhập kết cục thật từ file CSV (`case_id` hoặc `prediction_id`, `label`) để đo drift mô hình; trang Drift đưa ra việc cần làm (ghi thêm kết cục / hiệu chỉnh lại / huấn luyện lại) |
| `GET /reviews` · `GET/PATCH /reviews/{id}` 🔒 | Hàng đợi; chuyển `PENDING → IN_REVIEW → REVIEWED/ESCALATED` (sai thứ tự trả 409), mỗi bước ghi nhật ký |
| `POST /drift/{task}` | Kiểm tra drift của một lô ca mới so với tham chiếu trong gói mô hình (không cần nhãn) |
| `PUT /predictions/{id}/outcome` · `POST /outcomes` 🔒 | Ghi kết cục thật (1 = có biến cố) cho một dự đoán / theo lô; ghi lại sẽ sửa bản cũ |
| `GET /monitoring/{task}?mode=batch\|day&size=200` 🔒 | Giám sát sau triển khai trên các dự đoán của phiên bản đang phục vụ, theo cửa sổ: drift dữ liệu (PSI từng đặc trưng + PSI điểm, ngưỡng null theo cỡ mẫu) và drift mô hình (O/E + kiểm định z, ROC-AUC, PR-AUC, ECE so với mức nền dev trong gói) |
| `GET /reports/{task}/{kind}` | Báo cáo đánh giá: `metrics`, `baselines`, `calibration`, `explain`, `robustness`, `subgroup`, `drift`, `review` |
| `GET /admin/{whoami,data,models,system,audit}` 🔒 | Cổng quản trị: số liệu pipeline, danh mục mô hình, khối lượng, nhật ký kiểm toán |

```bash
curl -s localhost:8000/api/v1/cases/p1 | jq '.[2]' > case.json
curl -s -X POST localhost:8000/api/v1/predict/p1 -H 'Content-Type: application/json' -d @case.json | jq '{calibrated_probability, risk_level, review}'
```

**Giám sát drift sau triển khai** (cổng quản trị → Giám sát drift):

- *Drift dữ liệu* không cần nhãn: mỗi cửa sổ (mặc định 200 dự đoán liên tiếp, hoặc theo ngày) so với phân phối tham chiếu trong gói mô hình. Ngưỡng 0,10/0,25 không tính đến cỡ mẫu, nên mỗi đặc trưng còn có **ngưỡng null hai mẫu** (phân vị 99% PSI khi rút cửa sổ và tập tham chiếu từ cùng một phân phối); chỉ tính là lệch khi vượt cả hai. Nhờ vậy lô 200 ca không bị báo động giả do nhiễu.
- *Drift mô hình* cần kết cục thật, đến muộn (P1 lúc ra viện, P2 sau 30 ngày, P3 sau 90 ngày). Khi đủ 30 ca có nhãn: O/E kèm kiểm định z (|z| > 2 theo dõi, > 3 cảnh báo); khi đủ 10 ca dương: ROC-AUC giảm > 0,05 / 0,10, PR-AUC dưới 75% / 50% mức nền dev OOF.
- Xem thử trên máy cá nhân (gói demo, CSDL demo): `make simulate-drift` gửi 6 lô × 200 ca giả, lệch từ lô 4 (creatinine tăng, NT-proBNP mất dần, tỷ lệ tử vong thật tăng), lô cuối chưa có nhãn. Kết quả mong đợi: lô 1–3 ỔN ĐỊNH; lô 4–5 drift mô hình CẢNH BÁO; lô 5–6 drift dữ liệu CẢNH BÁO; lô 6 chỉ đo được drift dữ liệu. Script từ chối chạy khi gói đang phục vụ là gói thật.

**Giám sát dữ liệu theo Data SLO (MTTD, MTTDiag)** — chạy trên máy cá nhân, chỉ dữ liệu giả:

```bash
make obs-incidents      # gài 17 loại sự cố × 10 seed vào luồng Gold giả mỗi giờ → results/observability/incidents_*.json
make obs-scale TMP=/tmp/hg_obs   # chi phí: pandas theo cỡ lô; Spark local 1/2/4/6 lõi với 0,2–2 triệu dòng
make obs                # cả hai + hình; sau đó make report-assets để đưa vào báo cáo
```

Mỗi lô Gold được tóm thành một *hồ sơ* cộng dồn được (đếm, tổng, min/max, histogram; không chứa dòng bệnh nhân), kiểm tra theo `configs/data_slos.yaml`, rồi nếu có vi phạm thì `diagnose` xếp hạng 18 nguyên nhân (ví dụ đổi đơn vị: tỷ số trung bình khớp hệ số 88,4 của creatinine), định vị tầng lỗi qua số dòng từng tầng trong manifest, ước tính bài toán, đặc trưng và số ca bị ảnh hưởng, và đưa ra việc cần làm. Dùng trong mã:

```python
from observability import Contract, Monitor, Reference
from observability.monitor import load_slos
from observability.profile import profile_pandas          # hoặc profile_spark(sdf, contract, ref.edges)
from observability.diagnose import diagnose, impact, remediate
c, slos = Contract.load("p1"), load_slos()
ref = Reference.fit(clean_batches, c, slos, sizes=[2000, 6000])   # các lô sạch làm tham chiếu
mon = Monitor(ref, slos)
prof = profile_pandas(batch, c, ref.edges)
checks = mon.evaluate(prof, manifest, batch_time)
hyp = diagnose(checks, prof, ref, manifest)
if hyp: print(hyp[0]["title"], impact(hyp[0], prof, ref), remediate(hyp[0]))
```

Kết quả (máy i7-8750H, lô 2.000 dòng mỗi giờ, 170 sự cố): phát hiện 99,4% (cổng chất lượng sẵn có 35,3%, thêm PSI > 0,25 được 58,8%); 14/17 kịch bản bắt ngay khi lô đến (~0,07 s); lô trễ bắt sau 35 phút (= SLO 30 + chu kỳ 5); MTTDiag 0,10 s; nguyên nhân đúng ở vị trí đầu 99,4%; 1/510 lô sạch báo nhầm. Lập hồ sơ một lô cỡ Gold P1 (~79 nghìn dòng) mất 0,38 s trên pandas. Đây là kết quả mô phỏng với sự cố do nhóm tự thiết kế, chưa phải sự cố thật.

**Notebook học từng phần** (`jupyter lab notebooks/`): `01` dữ liệu–cohort–nhãn · `02` đặc trưng–chất lượng · `03` mô hình–so sánh · `04` hiệu chuẩn–review · `05` SHAP · `06` thiếu dữ liệu–nhóm phụ · `07` drift · `08` benchmark Big Data · `09` hệ thống–API. Mặc định đọc kết quả demo; trên EC2 đặt `REAL = True`.

## 9. Kiểm thử

| Lệnh | Phạm vi |
|---|---|
| `make test` | Toàn bộ: Spark ETL đầu–cuối trên MIMIC giả (cohort, nhãn, đặc trưng, rò rỉ có gài lỗi), ML, độ tin cậy, API. Lần chạy gần nhất (Linux, Java 17): 187/187 đạt |
| `make test-fast` | Không cần Spark: ML, độ tin cậy, API |
| `pytest tests/test_observability.py` | Module quan sát dữ liệu: hồ sơ gộp được, không báo giả trên lô sạch, 16 kịch bản sự cố được phát hiện và chẩn đoán đúng, tác động, hồ sơ Spark khớp pandas (26 test) |
| `make verify-deploy URL=…` | Ứng dụng đang chạy với ba gói mô hình thật: 17/17 kiểm tra đạt (`results/deploy_check/`) |
| `make demo-bigdata` | Demo Big Data trên dữ liệu thật trong S3 (EC2), chỉ in số tổng hợp |
| CI (`.github/workflows/ci.yml`) | Python + Java 17 trên Ubuntu; chặn file dữ liệu bị commit nhầm; build frontend; build 2 Docker image |

## 10. Giới hạn

Dữ liệu một trung tâm (BIDMC, Boston), chưa kiểm định ngoài · cohort chọn bằng ICD lúc xuất viện · 417 ca tử vong trước giờ 24 nằm ngoài P1 · P2 chỉ thấy tái nhập cùng bệnh viện · `dod` chỉ ghi nhận tử vong ngoài viện trong giới hạn của hồ sơ tiểu bang · sinh hiệu chỉ có ở ca ICU · một số phép đo thiếu `storetime` · `anchor_year_group` là khoảng 3 năm gắn theo bệnh nhân nên phân lô thời gian chỉ gần đúng · thang điểm lâm sàng là bản xấp xỉ · SHAP không phải quan hệ nhân quả · người xem xét là thành viên nhóm, chưa phải bác sĩ.
