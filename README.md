# HeartGuard AI: Trustworthy Heart Failure Risk Intelligence

HeartGuard AI là nguyên mẫu hệ thống dự đoán nguy cơ cho bệnh nhân suy tim trên dữ liệu MIMIC-IV v3.1. Hệ thống gồm ba phần:

1. **Pipeline dữ liệu phân tán** bằng Apache Spark trên AWS, theo kiến trúc Bronze → Silver → Gold, có cổng kiểm tra chất lượng, chống rò rỉ thời gian và giám sát từng lô dữ liệu theo Data SLO trước khi phát hành.
2. **Ba bài toán dự đoán**: tử vong trong viện (P1), tái nhập viện 30 ngày (P2), tử vong 90 ngày sau xuất viện (P3).
3. **Lớp độ tin cậy** bao quanh mô hình: hiệu chuẩn xác suất, giải thích SHAP cho từng bệnh nhân, độ nhạy với dữ liệu thiếu, nhất quán giữa các nhóm bệnh nhân, giám sát drift dữ liệu và drift mô hình, quy trình xem xét thủ công có nhật ký kiểm toán.

> **Nguyên mẫu nghiên cứu, không dùng cho chẩn đoán hay điều trị.**
>
> Kho mã **không chứa dữ liệu MIMIC-IV**. Dữ liệu gốc chỉ nằm trong bucket S3 riêng của nhóm theo thoả thuận sử dụng dữ liệu của PhysioNet. Không commit, không chia sẻ và không đưa dữ liệu thật vào công cụ trực tuyến. Mọi số liệu trong `results/` là số tổng hợp; ô có ít hơn 10 ca đã được che.

Học phần Kỹ thuật và công nghệ dữ liệu lớn (INT3229), Đề tài 4, Nhóm 11: Đinh Văn Quốc Chưởng (trưởng nhóm), Tôn Thiện Khoẻ, Đặng Thái Hà, Bùi Anh Chiến, Đoàn Thái Hùng.

## Mục lục

1. [Sản phẩm nộp](#1-sản-phẩm-nộp)
2. [Kết quả chính](#2-kết-quả-chính)
3. [Bài toán và truy vết yêu cầu](#3-bài-toán-và-truy-vết-yêu-cầu)
4. [Kiến trúc](#4-kiến-trúc)
5. [Cấu trúc thư mục](#5-cấu-trúc-thư-mục)
6. [Biên dịch và xây dựng mã nguồn (Build)](#6-biên-dịch-và-xây-dựng-mã-nguồn-build)
7. [Triển khai hệ thống (Deployment)](#7-triển-khai-hệ-thống-deployment)
8. [Cấu hình (Configuration)](#8-cấu-hình-configuration)
9. [Vận hành (Operation)](#9-vận-hành-operation)
10. [Sử dụng (Usage)](#10-sử-dụng-usage)
11. [Kiểm thử](#11-kiểm-thử)
12. [Xử lý lỗi thường gặp](#12-xử-lý-lỗi-thường-gặp)
13. [Giới hạn](#13-giới-hạn)

**Xem nhanh trên máy cá nhân** (Python 3.12, Node.js 20; không cần AWS và dữ liệu thật):

```bash
python3.12 -m venv .venv && source .venv/bin/activate     # Windows: py -3.12 -m venv .venv, rồi .venv\Scripts\activate
pip install -r requirements-dev.txt && make install-web
make demo                         # mô hình demo và nhật ký giám sát demo, từ dữ liệu giả
make api                          # cửa sổ 1: http://localhost:8000/docs
make web                          # cửa sổ 2: http://localhost:5173
```

---

## 1. Sản phẩm nộp

| Sản phẩm theo đề | Vị trí |
|---|---|
| Báo cáo định dạng IEEE, hai cột, 25 trang | [`report/HeartGuard_AI_BaoCao_Nhom11.pdf`](report/HeartGuard_AI_BaoCao_Nhom11.pdf); mã nguồn LaTeX trong `report/` (gói đầy đủ: `report/HeartGuard_AI_IEEE_LaTeX.zip`) |
| Slide thuyết trình, 25 trang | [`report/HeartGuard_AI_HoanThien_Nhom11.pptx`](report/HeartGuard_AI_HoanThien_Nhom11.pptx) |
| Demo hệ thống | Kịch bản demo: [`docs/DEMO.md`](docs/DEMO.md); demo Big Data trên dữ liệu thật: `make demo-bigdata` |
| Tài liệu đặc tả giải pháp: vấn đề, yêu cầu, kiến trúc, luồng dữ liệu, thuật toán, giao diện, mô hình triển khai, kế hoạch đánh giá | [`docs/dac_ta_giai_phap/DacTaGiaiPhap_HeartGuardAI.pdf`](docs/dac_ta_giai_phap/DacTaGiaiPhap_HeartGuardAI.pdf), 62 trang, có sơ đồ C4, DFD và UML |
| Nguyên mẫu thử nghiệm | Mã nguồn trong kho này; kết quả trên dữ liệu thật trong `results/`; kết quả giám sát dữ liệu (dữ liệu giả) trong `results/observability/` |
| `README.md`: biên dịch và xây dựng, triển khai, cấu hình, vận hành, sử dụng | Tài liệu này, mục 6 đến mục 10 |

## 2. Kết quả chính

Kết quả trên tập test 15% chia theo bệnh nhân. Tập test **chỉ được mở sau khi chốt mô hình** theo luật chọn đặt trước; mỗi lần mở được ghi trong `results/trust/<task>/test_lock.json`.

| Bài toán | Mô hình | PR-AUC [CI 95%] | ROC-AUC [CI 95%] | Brier | O/E |
|---|---|---|---|---|---|
| P1 tử vong trong viện | XGBoost | 0,344 [0,304; 0,388] | 0,856 [0,840; 0,871] | 0,038 | 1,01 |
| P2 tái nhập viện 30 ngày | LightGBM | 0,415 [0,385; 0,444] | 0,681 [0,667; 0,695] | 0,171 | 1,02 |
| P3 tử vong 90 ngày | XGBoost | 0,353 [0,320; 0,387] | 0,802 [0,783; 0,817] | 0,078 | 1,00 |

- **So với thang điểm lâm sàng** trên cùng tập con: P1 đạt PR-AUC 0,365 so với 0,189 của GWTG-HF; P2 đạt 0,431 so với 0,365 của HOSPITAL.
- **Tám lớp kiểm chứng**, năm trong tám loại lỗi đã xảy ra trong quá trình thực hiện và được các lớp này phát hiện: giá trị xét nghiệm bị chặn bị đọc thành thiếu (31,2% troponin T), lineage lệch bị cổng chất lượng chặn, chênh lệch giữa hai mô hình nhỏ hơn độ nhiễu, trọng số lớp làm Brier tăng 2 đến 4 lần, tỷ lệ tử vong thay đổi từ 3,79% lên 8,01% theo thời gian.
- **Xử lý dữ liệu lớn**: bảng `labevents` có 158.374.764 dòng được lọc còn 2.588.878 phép đo trong cửa sổ của P1. Strong scaling giảm thời gian từ 678,7 s (1 lõi) xuống 193,4 s (8 lõi). Trên cụm EMR, một node mất 445,2 s, hai node mất 269,3 s. pandas trên một máy 32 GB không đọc hết `labevents`.
- **Giám sát dữ liệu**: trên 170 sự cố mô phỏng, module phát hiện 99,4% (cổng chất lượng sẵn có: 35,3%), MTTD trung bình 12,7 phút, MTTDiag trung bình 0,10 s, 1 trong 510 lô sạch bị cảnh báo nhầm.
- **Triển khai**: ứng dụng chạy với ba gói mô hình thật nạp từ S3, đạt 17/17 kiểm tra trong `results/deploy_check/`.

## 3. Bài toán và truy vết yêu cầu

| | P1 · Tử vong trong viện | P2 · Tái nhập viện 30 ngày | P3 · Tử vong 90 ngày sau xuất viện |
|---|---|---|---|
| Mốc dự đoán | `admittime` + 24 giờ | `dischtime` | `dischtime` |
| Số lượt nhập viện | 73.768 | 72.666 | 75.285 |
| Số bệnh nhân | 30.287 | 27.870 | 28.855 |
| Tỷ lệ dương | 4,86% (3.588) | 24,49% (17.796) | 10,06% (7.571) |
| Số đặc trưng trong Gold | 114 | 146 | 146 |

Cohort gồm 80.746 lượt nhập viện của 31.423 bệnh nhân từ 18 tuổi có mã suy tim, lấy từ 546.028 lượt nhập viện của MIMIC-IV. Chi tiết phễu lọc, nhãn và cách chia tập: `results/data/verified_v1.json`.

**Truy vết yêu cầu của đề tới thành phần hệ thống**

| Yêu cầu của Đề tài 4 | Thành phần | Bằng chứng |
|---|---|---|
| Pipeline tạo đặc trưng phân tán | `data_spark/` (Bronze → Silver → Gold, PySpark trên S3) | `results/data/`, `results/benchmark/` |
| Huấn luyện và so sánh các mô hình nền | `ml/models/`, `ml/baselines.py`, `ml/trust/run.py` | CV 5 fold theo bệnh nhân, bootstrap ghép cặp, thang điểm GWTG-HF, HOSPITAL, LACE |
| ROC-AUC, PR-AUC, F1, hiệu chuẩn | `trustworthy_ai/evaluation.py`, `calibration.py`, `utility.py` | CI 95% theo bệnh nhân, O/E, slope, ECE, decision curve |
| Giải thích cho từng bệnh nhân | `trustworthy_ai/explain.py`, `POST /explain/{task}` | TreeSHAP, độ ổn định giữa các fold, deletion curve, đối chiếu y văn |
| Độ nhạy với dữ liệu thiếu | `trustworthy_ai/robustness.py` | Đường suy giảm PR-AUC và O/E theo các kịch bản che |
| Nhất quán giữa các nhóm bệnh nhân | `trustworthy_ai/subgroup.py` | 13 trục, kể cả trục giao nhau; hiệu chỉnh Holm và Benjamini–Hochberg |
| Drift dữ liệu và drift mô hình | `trustworthy_ai/drift.py`, `POST /drift/{task}`, `GET /monitoring/{task}` | PSI kèm ngưỡng null, bộ phân loại miền, ba chiến lược bảo trì |
| Xem xét thủ công ca nguy cơ cao hoặc độ tin cậy thấp | `trustworthy_ai/review.py`, `backend/app/routers/reviews.py` | 7 lý do gắn cờ, vòng đời ca và nhật ký, đường risk–coverage |
| Giám sát dữ liệu: độ tươi mới, khối lượng, phân phối, lược đồ, nguồn gốc, tình trạng pipeline, Data SLO; phát hiện sự cố, ước tính tác động, đề xuất khắc phục; MTTD, MTTDiag, khả năng mở rộng | `observability/` (được `data_spark/` gọi trước khi phát hành Gold), `configs/data_slos.yaml`, trang quản trị Giám sát dữ liệu | `results/observability/`, `tests/test_observability*.py`, mục 10.5 |

## 4. Kiến trúc

```text
 PhysioNet MIMIC-IV v3.1
        │ aws s3 sync (một lần)
        ▼
 S3 heartguard-mimic-group11 ─────────────────────────────────────────────────────────────────┐
  bronze/ (csv.gz, 10 GB) ─► silver/ (Parquet) ─► processed/{cohort,labels} ─► gold/{p1,p2,p3}/<ver>/ │
        ▲  Spark trên EC2 (local[n]), cụm standalone (deploy/spark) hoặc Amazon EMR (deploy/emr)  │
        │                                                                                       ▼
        │                         observability/ (giám sát từng lô Gold)      ml/ + trustworthy_ai/
        │                                                                       │ gói mô hình + SHA256SUMS
        │                                                                       ▼
        └──────────────────────────────────── model-artifacts/<task>/<version>/ ── nạp một lần ─► FastAPI
                                                                                                │
                                              React (nginx) ◄────────────── /api/v1 ────────────┤
                                                                            PostgreSQL ◄────────┘
                                                                 (dự đoán, hàng đợi review, nhật ký)
```

- Gold chỉ được phát hành khi cổng chất lượng, chống rò rỉ **và** bộ giám sát theo Data SLO cùng cho qua; lô bị chặn thì Gold đang dùng giữ nguyên.
- Gói mô hình gồm mô hình, bộ hiệu chuẩn, ngưỡng, phân phối tham chiếu cho drift và tệp `SHA256SUMS`; API kiểm tra checksum trước khi nạp.
- Ứng dụng web có hai cổng: cổng người dùng cho nhân viên y tế và cổng quản trị cho nhóm vận hành.

## 5. Cấu trúc thư mục

```text
configs/            data.yaml · hf_codes.yaml · feature_items.yaml · splits.yaml · data_slos.yaml
contracts/          gold_schema_{p1,p2,p3}.json (hợp đồng cột Gold) · api_contract.md
data_spark/         Pipeline Spark
  common/             session.py (SparkSession, S3A, cụm) · io.py (đọc bảng theo schema cố định)
  bronze_to_silver.py csv.gz → Parquet đã ép kiểu và phân vùng
  cohort.py, labels.py               cohort suy tim; nhãn P1, P2, P3
  features.py, features_discharge.py đặc trưng tại mốc +24 giờ (P1) và mốc xuất viện (P2, P3)
  quality.py, quality_discharge.py   kiểm tra chất lượng và rò rỉ thời gian; không đạt thì không ghi Gold
  pipeline_runner.py                 điều phối các bước, gọi bộ giám sát, ghi manifest và báo cáo
  scaling.py, benchmark.py           đo strong scaling, weak scaling, ablation, so sánh pandas
ml/                 Học máy
  common/             chia tập theo bệnh nhân, chỉ số, khung chạy chung
  models/             logistic.py · xgboost_model.py · lightgbm_model.py · random_forest.py
  baselines.py        mô hình nền và thang điểm GWTG-HF, HOSPITAL, LACE (bản xấp xỉ)
  trust/              run.py (CV, hiệu chuẩn, SHAP, thiếu dữ liệu, nhóm phụ, drift, review, mở test, đóng gói) · report.py
trustworthy_ai/     Thư viện độ tin cậy dùng chung cho đánh giá offline và API
observability/      Giám sát dữ liệu: contract · profile (pandas, Spark) · monitor (SLO sáu trụ cột)
                      diagnose (nguyên nhân, tác động, khắc phục) · gate (cổng trong pipeline, nhật ký)
                      incidents (MTTD, MTTDiag) · simulate (gài sự cố)
backend/app/        FastAPI: main · config · db · registry (nạp gói) · ratelimit · pdf_extract · routers/
frontend/           React + TypeScript (Vite) · nginx.conf · Dockerfile
deploy/             docker-compose.yml · spark/ · emr/ · ec2/ · aws/iam-policy.json
notebooks/          01 đến 09: mỗi phần một notebook để chạy lại và đọc số liệu
results/            Số liệu tổng hợp: data/ · models/ · trust/<task>/ · benchmark/ · observability/ · deploy_check/
tools/              Dữ liệu giả, gói mô hình demo, chạy theo lượt, demo Big Data, kiểm chứng triển khai, sinh bảng báo cáo
tests/              pytest: Spark ETL, chống rò rỉ, học máy, độ tin cậy, giám sát dữ liệu, API
report/             Báo cáo IEEE (main.tex, sections/, generated/, figures/) và slide
docs/               DEMO.md · dac_ta_giai_phap/ (tài liệu đặc tả LaTeX và PDF)
Makefile            Toàn bộ lệnh build, chạy và kiểm thử (make help)
```

## 6. Biên dịch và xây dựng mã nguồn (Build)

### 6.1 Yêu cầu môi trường

| Thành phần | Phiên bản | Dùng cho |
|---|---|---|
| Python | 3.12 (Spark 3.5 hỗ trợ 3.8 đến 3.12) | Pipeline, học máy, API, kiểm thử |
| Java | 17 | PySpark |
| Node.js | 20 | Build giao diện |
| Docker và Docker Compose plugin | bản mới | Triển khai ứng dụng |
| GNU make | bất kỳ | Chạy lệnh trong `Makefile` |
| TeX (MiKTeX hoặc TeX Live), latexmk | bất kỳ | Biên dịch báo cáo và tài liệu đặc tả |

Trên EC2 Ubuntu, `deploy/ec2/bootstrap.sh` cài toàn bộ phần mềm cần thiết.

### 6.2 Cài đặt và build mã nguồn

```bash
git clone https://github.com/chuongdinh277/BigData.git HeartGuard-AI
cd HeartGuard-AI
python3.12 -m venv .venv
source .venv/bin/activate                 # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt       # pipeline, học máy, API, kiểm thử, Jupyter
make install-web                          # cài thư viện giao diện
cd frontend && npm run build && cd ..     # kiểm tra kiểu TypeScript và build giao diện
docker build -f backend/Dockerfile -t heartguard-api .
docker build -t heartguard-web frontend
make test                                 # toàn bộ kiểm thử (cần Java 17)
```

| Tệp phụ thuộc | Dùng khi |
|---|---|
| `requirements.txt` | Pipeline Spark, học máy, API, kiểm thử |
| `requirements-api.txt` | Container API (không có Spark và Optuna) |
| `requirements-dev.txt` | Thêm Jupyter để chạy `notebooks/` |

### 6.3 Build báo cáo và tài liệu đặc tả

Cả hai tài liệu dùng pdflatex với bảng mã tiếng Việt T5.

```bash
python tools/build_report_assets.py       # sinh bảng report/generated/ và hình report/figures/ từ results/
cd report && latexmk -pdf main.tex && cd ..
cd docs/dac_ta_giai_phap && latexmk -pdf main.tex && cd ../..
```

Báo cáo dùng kiểu trích dẫn `report/IEEEtranHG.bst`, là bản IEEEtran bỏ dấu ngoặc quanh tên bài báo.

## 7. Triển khai hệ thống (Deployment)

### 7.1 Hạ tầng AWS

| Thành phần | Cấu hình |
|---|---|
| S3 `heartguard-mimic-group11` (us-east-1) | Riêng tư, bật Block Public Access, mã hoá SSE-S3; tầng Bronze chỉ đọc |
| EC2 (khuyến nghị m5.2xlarge, 8 vCPU, 32 GB, EBS từ 100 GB) | Ubuntu 22.04 hoặc 24.04; IAM Role theo `deploy/aws/iam-policy.json`, không lưu access key trên máy |
| Security Group | Chỉ mở cổng 22 (SSH) và 8080 (web) cho IP của nhóm; cổng 7077 và 8081 chỉ mở trong VPC khi chạy cụm |
| Chi phí | Bật cảnh báo AWS Budget; tắt EC2 ngay khi xong việc bằng `deploy/ec2/ec2.sh stop` |

```bash
bash deploy/ec2/bootstrap.sh      # một lần trên EC2 mới: Java 17, Python 3.12, Docker, mã nguồn, môi trường ảo
make check-aws                    # xác nhận IAM Role đọc được bucket
```

### 7.2 Cụm Spark standalone (tuỳ chọn)

```bash
deploy/spark/cluster.sh master                                          # trên máy master
deploy/spark/cluster.sh worker spark://<ip-private-master>:7077 4 12g   # trên mỗi worker, cùng VPC và IAM Role
export HG_SPARK_MASTER=spark://<ip-private-master>:7077
export HG_SPARK_CONF=spark.executor.memory=10g,spark.executor.cores=3
make etl TASK=p1
```

Tham số khuyến nghị (bộ nhớ executor, số partition shuffle, AQE, skew join, event log) nằm trong `deploy/spark/spark-defaults.conf`.

### 7.3 Cụm Amazon EMR

`deploy/emr/run_scaling.sh` chạy job tạo đặc trưng P1 trên cụm YARN với 1 và 2 node core. Cụm tự kết thúc khi bước đo xong hoặc gặp lỗi. Lệnh tạo cụm và cách tính chi phí ghi ở đầu tệp; kết quả ghi vào `results/benchmark/emr_scaling.csv`.

### 7.4 Ứng dụng: PostgreSQL, FastAPI, React

```bash
cp .env.example .env              # đặt POSTGRES_PASSWORD, ADMIN_TOKEN, MODEL_SOURCE=s3
make up                           # docker compose -f deploy/docker-compose.yml --env-file .env up -d --build
make verify-deploy                # kiểm tra ứng dụng chạy đúng gói mô hình thật
make logs
make down
```

Sau khi chạy, giao diện ở `http://<EC2-public-IP>:8080`. API nạp gói mô hình **một lần** khi khởi động: với `MODEL_SOURCE=s3`, API tải `model-artifacts/<task>/<version>/` bằng IAM Role và kiểm tra SHA256. Bài toán chưa có gói sẽ tự tắt, các bài toán khác vẫn hoạt động.

### 7.5 Chạy trên máy cá nhân không dùng AWS

Người có quyền truy cập PhysioNet có thể chạy toàn bộ pipeline trên Windows với WSL Ubuntu, dữ liệu đặt ở thư mục cục bộ. Khi đặt `HG_DATA_ROOT`, mọi đường dẫn `s3://<bucket>/...` được ánh xạ thành `$HG_DATA_ROOT/...`. Hướng dẫn đầy đủ: [`tools/local/README.md`](tools/local/README.md).

```bash
make local-smoke                  # chạy thử cả chuỗi trên MIMIC giả, khoảng 15 phút
bash tools/run_batch.sh SABC      # chạy trên dữ liệu thật, nên chạy trong tmux
```

## 8. Cấu hình (Configuration)

| Tệp | Nội dung |
|---|---|
| `.env` (tạo từ `.env.example`) | Spark: `HG_SPARK_MASTER`, `HG_DRIVER_MEMORY`, `HG_SHUFFLE_PARTITIONS`, `HG_SPARK_CONF`, `HG_HADOOP_AWS`; bài toán: `HG_TASK`; ứng dụng: `POSTGRES_PASSWORD`, `MODEL_SOURCE`, `MODEL_S3_PREFIX`, `MODEL_VERSION_P1` đến `MODEL_VERSION_P3`, `TASKS`, `WEB_PORT`, `CORS_ORIGINS`; bảo mật: `ADMIN_TOKEN`, `REVIEWER_TOKENS`, `RATE_LIMIT_PER_MIN`; vùng AWS: `AWS_REGION` |
| `configs/data.yaml` | Đường dẫn S3 của từng tầng, mốc dự đoán (24 giờ, 30 ngày, 90 ngày), cửa sổ xét nghiệm, ngưỡng che ô nhỏ (10 ca) |
| `configs/hf_codes.yaml` | Mã ICD-9 và ICD-10 xác định suy tim và 8 bệnh nền |
| `configs/feature_items.yaml` | `itemid`, đơn vị chuẩn và khoảng sinh lý của 20 xét nghiệm và 7 sinh hiệu |
| `configs/splits.yaml` | SHA256 của bản chia tập đã khoá; mọi thí nghiệm kiểm tra khi nạp |
| `configs/data_slos.yaml` | Data SLO của sáu trụ cột, chu kỳ lô, cửa sổ trượt, ngưỡng PSI null; `pipeline_run.schedule_minutes` bật cảnh báo lô trễ khi chạy theo lịch |
| `contracts/gold_schema_*.json` | Cột Gold được phép, cột bị cấm (chống rò rỉ), cột nhãn, cột chỉ dùng để phân nhóm |
| `deploy/spark/spark-defaults.conf` | Tham số Spark khuyến nghị cho EC2 |

Các giá trị Data SLO chính trong `configs/data_slos.yaml`:

| Trụ cột | SLO |
|---|---|
| Độ tươi mới | Lô trễ quá hạn 30 phút (kiểm tra mỗi 5 phút); ca mới nhất không cũ hơn 48 giờ so với thời điểm lô. MIMIC-IV là dữ liệu tĩnh nên pipeline so với ca mới nhất của lô đã phát hành gần nhất |
| Khối lượng | Số dòng lệch trung vị tham chiếu quá 25% là cảnh báo, quá 40% là lỗi; không có khoá trùng |
| Lược đồ | Đủ cột theo hợp đồng, đúng kiểu, không có cột bị cấm; cột lạ là cảnh báo |
| Phân phối | Tỷ lệ thiếu tăng không quá 15 điểm %; tỷ lệ ngoài khoảng sinh lý tăng không quá 2 điểm %; PSI dưới ngưỡng null; tỷ lệ kết cục lệch không quá 4σ |
| Nguồn gốc | Không có ca sai mốc dự đoán; nhãn chỉ nhận 0 hoặc 1 |
| Tình trạng pipeline | Manifest có trạng thái OK; mỗi bước chạy không quá 900 giây |

## 9. Vận hành (Operation)

Mọi thao tác chạy qua `make`; `make help` liệt kê toàn bộ lệnh. Thứ tự chạy trên EC2 với dữ liệu thật:

| Bước | Lệnh | Việc thực hiện | Đầu ra |
|---|---|---|---|
| 1 | `make silver` | Chuyển Bronze csv.gz sang Silver Parquet (một lần) | `s3://.../silver/` |
| 2 | `make feasibility` | Đếm số dòng và dung lượng từng bảng | `reports/stage1/` |
| 3 | `make etl TASK=p1 VERSION=v1_1` | Cohort, nhãn, đặc trưng, kiểm tra chất lượng, giám sát theo Data SLO, ghi Gold | `s3://.../gold/p1/v1_1/`, `results/data/` |
| 4 | `make etl TASK=p2`, `make etl TASK=p3` | Gold tại mốc xuất viện | `s3://.../gold/{p2,p3}/` |
| 5 | `make split TASK=p2` (và p3) | Chia tập theo bệnh nhân, ghi SHA256 vào `configs/splits.yaml` | `s3://.../splits/` |
| 6 | `make bench` | Phễu dữ liệu, so sánh pandas và Spark, strong scaling, weak scaling, ablation | `results/benchmark/` |
| 7 | `make trust TASK=p1` (p2, p3) | CV, thang điểm lâm sàng, hiệu chuẩn, SHAP, thiếu dữ liệu, nhóm phụ, drift, review; tập test vẫn đóng | `results/trust/<task>/` |
| 8 | Họp nhóm chốt mô hình | Áp dụng luật chọn đặt trước và ghi biên bản quyết định | |
| 9 | `make open-test TASK=p1` | Mở tập test **một lần**, tải gói mô hình lên S3 | `test_lock.json`, `s3://.../model-artifacts/` |
| 10 | `make up` | Triển khai ứng dụng | `http://<ip>:8080` |
| 11 | `make verify-deploy` | Kiểm tra ứng dụng chạy đúng gói thật (không phải gói demo, nạp từ S3, phiên bản và ngưỡng khớp `results/`), thử dự đoán, drift, review | `results/deploy_check/<thời điểm>/summary.md` |
| 12 | Ghi kết cục thật khi có (trang Lịch sử hoặc `POST /outcomes`) | Theo dõi drift dữ liệu trên dự đoán đã phục vụ và drift mô hình khi có nhãn | `GET /monitoring/{task}` |
| 13 | `deploy/ec2/ec2.sh stop` | Tắt máy, kiểm tra EBS và Elastic IP | |

**Nguyên tắc vận hành**

- **Tập test chỉ mở sau khi chốt mô hình.** Mỗi lần mở được ghi vào `test_lock.json`; mở lại phải dùng tuỳ chọn `--force-reopen-test`. Lần chạy bổ sung dùng lại đúng mô hình đã chốt với tuỳ chọn `--addendum`, và PR-AUC test phải tái tạo số cũ với sai lệch không quá 0,005.
- **Gold chỉ được ghi khi kiểm tra chất lượng và rò rỉ đạt.** P1 ghi vào bản tạm `gold/p1/<version>_staging` và chỉ chuyển thành bản chính khi đạt; bản không đạt nằm lại ở chỗ tạm, Gold cũ không bị ảnh hưởng. P2 và P3 kiểm tra trên lô trong bộ nhớ, đạt mới ghi.
- **Bộ giám sát chạy trong mỗi lượt `make etl`** (mục 10.5). Lô đạt đầu tiên của mỗi bài toán thành mốc tham chiếu. Lô sau có sự cố nghiêm trọng thì bị chặn, lệnh trả mã lỗi và in nguyên nhân cùng cách khắc phục. Khi thay đổi là chủ ý, ví dụ sửa định nghĩa đặc trưng, lập mốc mới bằng `python -m data_spark.pipeline_runner --task p1 --steps features validate --version <phiên bản> --new-baseline` (P2, P3 chỉ cần `--steps features`). Lỗi của chính bộ giám sát được ghi trạng thái ERROR và không chặn pipeline.
- **Chạy theo lượt trong tmux**: `bash tools/run_batch.sh A|B|C|D|V2`. Log từng bước ghi vào `reports/runs/<RUN_ID>/`; đặt `SHUTDOWN=1` để máy tự tắt khi xong.
- **Cổng kiểm tra kết quả**: `python tools/check_results.py --stage A|B|C|D` kiểm tra số liệu của từng lượt. Sau mỗi lượt, `bash tools/publish_results.sh <lượt>` chạy cổng kiểm tra, quét cột định danh bệnh nhân, rồi mới đẩy `results/` lên GitHub.
- **Cập nhật mô hình đang phục vụ**: đặt `MODEL_VERSION_Px` trong `.env` rồi chạy lại `make up`. Gói cũ vẫn lưu trên S3 nên có thể quay lại phiên bản trước.

## 10. Sử dụng (Usage)

### 10.1 Chạy thử trên máy cá nhân với dữ liệu giả

```bash
make demo                         # demo-models: gói mô hình P1, P2, P3 từ dữ liệu giả; obs-demo: nhật ký giám sát demo
make api                          # API tại http://localhost:8000/docs
make web                          # giao diện tại http://localhost:5173
```

### 10.2 Giao diện web

| Cổng | Người dùng | Trang |
|---|---|---|
| `/app` | Nhân viên y tế | Dự đoán (xác suất đã hiệu chuẩn, mức nguy cơ, SHAP, độ tin cậy), Giải thích, Kiểm tra đầu vào, Lịch sử |
| `/admin` (cần khoá) | Nhóm vận hành, người duyệt ca | Tổng quan, Hàng đợi review, Dữ liệu và pipeline, Giám sát dữ liệu, Danh mục mô hình, Đánh giá, Drift, Nhật ký kiểm toán, Hệ thống |

Cổng quản trị yêu cầu header `X-Admin-Token` bằng `ADMIN_TOKEN` trong `.env`. Chỉ để trống `ADMIN_TOKEN` khi chạy trên máy cá nhân; khi đó giao diện hiện cảnh báo. Đặt `REVIEWER_TOKENS` theo dạng `ten:khoa,ten2:khoa2` để mỗi người duyệt có khoá riêng và nhật ký review ghi tên đã xác thực. Bảng `review_audit` có trigger chặn sửa và xoá. Đây là kiểm soát truy cập tối thiểu cho nguyên mẫu, chưa phải đăng nhập SSO.

### 10.3 API

Tiền tố `/api/v1`; tài liệu OpenAPI đầy đủ ở `/docs`. Các endpoint ghi dấu (QT) cần khoá quản trị.

| Endpoint | Chức năng |
|---|---|
| `GET /tasks`, `GET /health` | Bài toán đang bật, phiên bản mô hình, tình trạng hệ thống |
| `GET /schema/{task}`, `GET /cases/{task}` | Danh sách trường đầu vào (tên, đơn vị, khoảng hợp lệ); ca demo |
| `POST /predict/{task}` | Xác suất đã hiệu chuẩn, mức nguy cơ, SHAP top-k, chất lượng đầu vào, cờ review (tự tạo ca trong hàng đợi) |
| `POST /explain/{task}`, `POST /validate/{task}` | Chỉ giải thích; chỉ kiểm tra đầu vào |
| `POST /extract/{task}` | Đọc phiếu xét nghiệm PDF và điền sẵn biểu mẫu; người dùng kiểm tra trước khi dự đoán |
| `GET /worklist/{task}/template`, `POST /worklist/{task}` | Danh sách ưu tiên: tải CSV nhiều bệnh nhân, chấm cả lô, đưa K ca trong năng lực vào hàng đợi review |
| `GET /reviews`, `GET /reviews/{id}`, `PATCH /reviews/{id}`, `GET /reviews/stats` (QT) | Hàng đợi review; trạng thái PENDING → IN_REVIEW → REVIEWED hoặc ESCALATED, chuyển sai thứ tự trả mã 409 |
| `PUT /predictions/{id}/outcome`, `POST /outcomes`, `POST /outcomes/{task}/csv` (QT) | Ghi kết cục thật theo từng dự đoán, theo lô hoặc từ tệp CSV |
| `POST /drift/{task}` | Kiểm tra drift của một lô ca mới so với tham chiếu trong gói mô hình |
| `GET /monitoring/{task}` (QT) | Giám sát sau triển khai theo cửa sổ: drift dữ liệu (PSI từng đặc trưng và PSI điểm) và drift mô hình (O/E kèm kiểm định z, ROC-AUC, PR-AUC, ECE) |
| `GET /reports/{task}/{kind}` | Báo cáo đánh giá: metrics, baselines, calibration, explain, robustness, subgroup, drift, review |
| `GET /admin/observability` (QT) | Nhật ký giám sát từng lô Gold: trạng thái sáu trụ cột, nguyên nhân, tác động, cách khắc phục, kết quả đánh giá bộ giám sát |
| `GET /admin/whoami`, `/admin/data`, `/admin/models`, `/admin/system`, `/admin/audit` (QT) | Dữ liệu cho cổng quản trị |

Ví dụ gọi API trên máy cá nhân:

```bash
curl -s localhost:8000/api/v1/cases/p1 | jq first > case.json
curl -s -X POST localhost:8000/api/v1/predict/p1 -H Content-Type:application/json -d @case.json | jq .risk_level
```

### 10.4 Giám sát drift sau triển khai

- **Drift dữ liệu** không cần nhãn. Mỗi cửa sổ (mặc định 200 dự đoán liên tiếp hoặc theo ngày) được so với phân phối tham chiếu trong gói mô hình. Ngoài ngưỡng PSI 0,10 và 0,25, mỗi đặc trưng có ngưỡng null hai mẫu (phân vị 99% của PSI khi hai mẫu cùng phân phối); một đặc trưng chỉ bị coi là lệch khi vượt cả hai ngưỡng, nhờ đó lô 200 ca không bị báo động giả do nhiễu.
- **Drift mô hình** cần kết cục thật, vốn đến muộn (P1 lúc ra viện, P2 sau 30 ngày, P3 sau 90 ngày). Khi đủ 30 ca có nhãn, hệ thống tính O/E kèm kiểm định z (|z| > 2 là theo dõi, > 3 là cảnh báo); khi đủ 10 ca dương, hệ thống so ROC-AUC và PR-AUC với mức nền của tập phát triển.
- **Xem thử**: `make simulate-drift` gửi 6 lô × 200 ca giả vào gói demo, dữ liệu bắt đầu lệch từ lô 4. Script từ chối chạy khi gói đang phục vụ là gói thật.

### 10.5 Giám sát chất lượng dữ liệu theo Data SLO

**Trong pipeline.** `make etl` tự gọi bộ giám sát (`observability/gate.py`) trên lô Gold vừa tạo, trước khi phát hành:

| Kết quả | Ý nghĩa | Phát hành Gold |
|---|---|---|
| BASELINE | Lô đạt đầu tiên, dùng làm mốc tham chiếu | Có |
| PASS, WARN | Đạt, hoặc có dấu hiệu cần theo dõi | Có |
| BLOCKED | Vi phạm SLO với nguyên nhân thuộc nhóm phải chặn, hoặc một bước pipeline lỗi | Không, Gold cũ giữ nguyên |
| ERROR | Bộ giám sát gặp lỗi khi chạy | Theo cổng chất lượng |

- Mốc tham chiếu và lịch sử hồ sơ lô nằm ở khu vực riêng (`reports/observability/` trên S3 hoặc `HG_DATA_ROOT`), không đưa lên GitHub.
- Nhật ký 50 lô gần nhất ghi ở `results/observability/pipeline/<bài toán>.json`: chỉ có số tổng hợp, số đếm nhỏ hơn 10 ca đã che. Trang quản trị **Giám sát dữ liệu** đọc tệp này.
- `make obs-demo` tạo nhật ký demo bằng đúng cổng trên với lô giả và sự cố gài sẵn; trang quản trị ghi rõ đó là nhật ký demo và tự chuyển sang nhật ký thật khi có.

**Đo hiệu quả bộ giám sát**

```bash
make obs-incidents                # gài 17 loại sự cố × 10 seed vào luồng Gold giả mỗi giờ
make obs-scale TMP=/tmp/hg_obs    # chi phí: pandas theo cỡ lô; Spark local 1, 2, 4, 6 lõi với 0,2 đến 2 triệu dòng
make obs                          # chạy cả hai và vẽ hình vào results/observability/
make report-assets                # đưa kết quả vào bảng của báo cáo
```

Với mỗi lô Gold, bộ giám sát thực hiện bốn bước:

1. **Lập hồ sơ lô**: số dòng, số ô thiếu, tổng, tổng bình phương, histogram trên biên bin cố định. Hồ sơ không chứa dòng bệnh nhân và cộng dồn được, nên lập song song được trên Spark và dùng được cho cửa sổ trượt ba lô.
2. **Kiểm tra theo SLO** của sáu trụ cột ở mục 8. Ngưỡng PSI được hiệu chỉnh trên toàn lô bằng thống kê max kiểu Westfall–Young để tỷ lệ báo động giả của cả lô xấp xỉ 1%.
3. **Chẩn đoán**: chấm điểm 18 giả thuyết nguyên nhân bằng luật, ví dụ tỷ số trung bình mới và cũ khớp hệ số 88,4 thì nguyên nhân là creatinine bị đổi đơn vị; định vị tầng lỗi qua số dòng từng tầng trong manifest.
4. **Ước tính tác động và đề xuất khắc phục**: xác định bài toán, cột và số dòng bị ảnh hưởng, thay đổi tỷ lệ cảnh báo của mô hình, mức nghiêm trọng (nguyên nhân thuộc nhóm phải chặn thì không ghi Gold và API giữ gói mô hình cũ), kèm danh sách biện pháp khắc phục.

Kết quả đo (lô 2.000 dòng mỗi giờ, 170 sự cố thuộc 17 kịch bản, 510 lô sạch; máy 6 lõi, 32 GB RAM):

| Chỉ số | Kết quả |
|---|---|
| Tỷ lệ phát hiện | 99,4% (169/170); cổng chất lượng sẵn có 35,3%; thêm PSI > 0,25 đạt 58,8% |
| Báo động giả | 1/510 lô sạch (0,2%) |
| MTTD | Trung bình 12,7 phút; 14/17 kịch bản phát hiện ngay ở lô lỗi đầu tiên; lô trễ 3 giờ phát hiện sau 35,0 phút; tuổi tăng 4 năm phát hiện sau trung bình 133,3 phút |
| MTTDiag | Trung bình 0,10 s; phân vị 95% là 0,46 s |
| Nguyên nhân đúng ở vị trí đầu | 168/169 sự cố đã phát hiện |
| Mức nghiêm trọng | 11/17 kịch bản HIGH, chặn ghi Gold; 6/17 kịch bản MEDIUM, chỉ cảnh báo |
| Tác động ước tính | Mất 55% dòng: ước tính 56,9% ca mất dự đoán, đo thật 55,0% |
| Khả năng mở rộng | pandas lập hồ sơ 78.834 dòng trong 0,38 s; Spark với 2,01 triệu dòng: 215,2 s (1 lõi), 125,8 s (2 lõi), 95,4 s (4 lõi) |

Đây là kết quả mô phỏng với các sự cố do nhóm thiết kế trên dữ liệu giả, chưa phải sự cố thật. Cổng trong pipeline đã chạy đầu cuối trên MIMIC giả (600 bệnh nhân) với sự cố gài vào từng tầng; chưa chạy trên MIMIC-IV thật.

### 10.6 Notebook

`jupyter lab notebooks/` mở chín notebook: 01 dữ liệu, cohort và nhãn; 02 đặc trưng và chất lượng; 03 mô hình và so sánh; 04 hiệu chuẩn và review; 05 SHAP; 06 thiếu dữ liệu và nhóm phụ; 07 drift; 08 benchmark Big Data; 09 hệ thống và API. Mặc định các notebook đọc kết quả demo; trên EC2 đặt biến `REAL = True`.

## 11. Kiểm thử

| Lệnh | Phạm vi |
|---|---|
| `make test` | 228 test: Spark ETL đầu cuối trên MIMIC giả (cohort, nhãn, đặc trưng, rò rỉ có gài lỗi), học máy, độ tin cậy, giám sát dữ liệu, API |
| `make test-fast` | Các test không cần Spark: học máy, độ tin cậy, API |
| `pytest tests/test_observability.py` | 26 test của module giám sát dữ liệu: hồ sơ cộng dồn được, không báo giả trên lô sạch, các kịch bản sự cố được phát hiện và chẩn đoán đúng, ước tính tác động, hồ sơ Spark khớp pandas |
| `pytest tests/test_observability_gate.py` | 15 test của cổng giám sát trong pipeline: lập mốc, chặn lô lỗi và giữ mốc cũ, che số đếm nhỏ, ghi bước lỗi, nơi lưu qua Hadoop FileSystem, API quản trị |
| `make verify-deploy URL=<địa chỉ>` | Kiểm tra ứng dụng đang chạy; lần chạy với ba gói mô hình thật đạt 17/17 |
| `make demo-bigdata` | Demo Big Data trên dữ liệu thật trong S3, chỉ in số tổng hợp |
| CI (`.github/workflows/ci.yml`) | Python và Java 17 trên Ubuntu; chặn tệp dữ liệu bị commit nhầm; build giao diện và hai Docker image |

## 12. Xử lý lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| Lỗi mã hoá khi in tiếng Việt trên Windows | Đặt biến môi trường `PYTHONUTF8=1` |
| PySpark không khởi động | Kiểm tra `java -version` là 17; trên Windows nên chạy phần Spark trong WSL hoặc trên EC2 |
| `make etl` dừng với `[giám sát] ... BLOCKED` | Đọc nguyên nhân và cách khắc phục in ngay sau đó hoặc ở trang Giám sát dữ liệu, sửa rồi chạy lại; nếu thay đổi là chủ ý thì thêm `--new-baseline` (mục 9) |
| `HADOOP_HOME is not set` khi ghi Parquet trên Windows | Chạy trong WSL, hoặc cài `winutils.exe` và đặt `HADOOP_HOME` |
| Không đọc được bucket S3 | Chạy `make check-aws`; kiểm tra IAM Role của EC2 và `AWS_REGION` trùng vùng của bucket |
| API báo thiếu bài toán | Gói mô hình của bài toán đó chưa có; chạy `make demo` (máy cá nhân) hoặc kiểm tra `MODEL_S3_PREFIX` và `MODEL_VERSION_Px` |
| Cổng quản trị báo lỗi 401 | Nhập đúng giá trị `ADMIN_TOKEN` trong `.env` |
| Mở lại tập test bị từ chối | Đây là hành vi đúng; tập test chỉ mở một lần, xem mục 9 |

## 13. Giới hạn

- Dữ liệu từ một trung tâm (BIDMC, Boston), chưa kiểm định ngoài.
- Cohort được chọn bằng mã ICD lúc xuất viện; 417 ca tử vong trước giờ thứ 24 nằm ngoài P1.
- P2 chỉ ghi nhận tái nhập viện tại cùng bệnh viện; tử vong ngoài viện chỉ có trong giới hạn của dữ liệu tiểu bang.
- Sinh hiệu chỉ có ở ca nằm ICU; một số phép đo thiếu `storetime`.
- `anchor_year_group` là khoảng 3 năm gắn theo bệnh nhân, nên việc chia lô theo thời gian chỉ gần đúng.
- Thang điểm lâm sàng là bản xấp xỉ; SHAP không biểu diễn quan hệ nhân quả.
- Bộ giám sát dữ liệu mới được kiểm chứng trên dữ liệu giả với sự cố mô phỏng.
- Người xem xét ca trong thử nghiệm là thành viên nhóm, chưa phải bác sĩ.
