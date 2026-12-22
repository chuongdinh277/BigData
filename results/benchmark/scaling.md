# Benchmark khả năng mở rộng của pipeline Spark

Job đo: `data_spark.features` (Gold P1, toàn cohort) — đọc Silver Parquet trên S3, lọc, join, tổng hợp cửa sổ thời gian.
Mỗi cấu hình chạy nhiều lần, báo trung vị. Nhiều core trên một máy KHÔNG tương đương nhiều máy (chung đĩa, mạng tới S3).

## Strong scaling (cùng dữ liệu, tăng core)

| Core | Trung vị (s) | Speedup S(n) | Hiệu suất E(n) | Lần chạy |
|---:|---:|---:|---:|---:|
| 1 | 678.7 | 1.00 | 100% | 3 |
| 2 | 391.3 | 1.73 | 87% | 3 |
| 4 | 250.2 | 2.71 | 68% | 3 |
| 8 | 193.4 | 3.51 | 44% | 3 |

Theo định luật Amdahl, S(n) = 1 / (f + (1 − f)/n) → phần tuần tự ước tính f ≈ **18%** (đọc file, lập kế hoạch, ghi kết quả).

## Weak scaling (dữ liệu tăng theo số core)

Lý tưởng: thời gian không đổi (1.00×). Hiệu suất weak = T(nhỏ nhất) / T(n).

| Cấu hình | Trung vị (s) | So với cấu hình nhỏ nhất | Hiệu suất weak |
|---|---:|---:|---:|
| 2 core / 25% | 116.3 | 1.00× | 100% |
| 4 core / 50% | 138.1 | 1.19× | 84% |
| 8 core / 100% | 192.1 | 1.65× | 61% |

Dữ liệu đầu vào của từng cấu hình (số dòng sau lấy mẫu theo bệnh nhân):

- 25%: labevents 39,277,313 dòng, chartevents 109,339,249 dòng, cohort 20,034 lượt
- 50%: labevents 78,908,552 dòng, chartevents 217,046,693 dòng, cohort 39,831 lượt

## Ablation tối ưu

| Cấu hình | Trung vị (s) | Chậm hơn bản đầy đủ |
|---|---:|---:|
| full | 198.2 | +0% |
| no_aqe | 193.9 | -2% |
| no_aqe_no_broadcast | 241.9 | +22% |
| no_broadcast | 253.4 | +28% |

## Quy mô từng bảng

```json
[
  {
    "table": "patients",
    "module": "hosp",
    "rows": 364627,
    "bronze_gz_bytes": 2835586,
    "silver_parquet_bytes": 2941062,
    "count_seconds": 4.9
  },
  {
    "table": "admissions",
    "module": "hosp",
    "rows": 546028,
    "bronze_gz_bytes": 19928140,
    "silver_parquet_bytes": 26212358,
    "count_seconds": 1.0
  },
  {
    "table": "diagnoses_icd",
    "module": "hosp",
    "rows": 6364488,
    "bronze_gz_bytes": 33564802,
    "silver_parquet_bytes": 83687377,
    "count_seconds": 1.4
  },
  {
    "table": "d_icd_diagnoses",
    "module": "hosp",
    "rows": 112107,
    "bronze_gz_bytes": 876360,
    "silver_parquet_bytes": 4109190,
    "count_seconds": 0.7
  },
  {
    "table": "d_labitems",
    "module": "hosp",
    "rows": 1650,
    "bronze_gz_bytes": 13169,
    "silver_parquet_bytes": 27633,
    "count_seconds": 0.6
  },
  {
    "table": "labevents",
    "module": "hosp",
    "rows": 158374764,
    "bronze_gz_bytes": 2592909134,
    "silver_parquet_bytes": 1038203707,
    "count_seconds": 16.5
  },
  {
    "table": "omr",
    "module": "hosp",
    "rows": 7753027,
    "bronze_gz_bytes": 44069351,
    "silver_parquet_bytes": 90245551,
    "count_seconds": 1.9
  },
  {
    "table": "icustays",
    "module": "icu",
    "rows": 94458,
    "bronze_gz_bytes": 3342355,
    "silver_parquet_bytes": 3933605,
    "count_seconds": 0.8
  },
  {
    "table": "d_items",
    "module": "icu",
    "rows": 4095,
    "bronze_gz_bytes": 58741,
    "silver_parquet_bytes": 86481,
    "count_seconds": 0.5
  },
  {
    "table": "chartevents",
    "module": "icu",
    "rows": 432997491,
    "bronze_gz_bytes": 3502392765,
    "silver_parquet_bytes": 2233236954,
    "count_seconds": 20.5
  }
]
```

## Phễu thu gọn labevents

```json
{
  "steps": {
    "labevents toàn bộ": 158374764,
    "20 xét nghiệm dùng làm đặc trưng": 61937884,
    "thuộc bệnh nhân cohort suy tim": 20272318,
    "trong cửa sổ [−6h, +24h] của lượt nhập viện": 2588878
  },
  "seconds": 33.3,
  "plans": {
    "broadcast": {
      "BroadcastHashJoin": true,
      "SortMergeJoin": false,
      "exchanges": 2,
      "file": "results/benchmark/plans/funnel_window_join_broadcast.txt"
    },
    "no_broadcast": {
      "BroadcastHashJoin": false,
      "SortMergeJoin": true,
      "exchanges": 4,
      "file": "results/benchmark/plans/funnel_window_join_no_broadcast.txt"
    }
  }
}
```

## pandas nạp toàn bộ labevents

```json
{
  "engine": "pandas",
  "source": "s3://hg-mimic-8057/bronze/mimiciv/3.1/hosp/labevents.csv.gz",
  "returncode": -9,
  "wall_seconds": 244.9,
  "failure": "bị hệ điều hành dừng (hết bộ nhớ, mã -9/137)"
}
```
