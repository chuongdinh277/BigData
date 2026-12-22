#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f "$HOME/venv-hg/bin/activate" ] && source "$HOME/venv-hg/bin/activate"
export PYTHONUTF8=1
BUCKET="${HG_BUCKET:?Đặt HG_BUCKET=<tên bucket chứa MIMIC-IV>}"
CORES="${1:-8}"
export AWS_REGION="${AWS_REGION:-$(aws s3api get-bucket-location --bucket "$BUCKET" --query LocationConstraint --output text)}"
OUT="s3a://$BUCKET/gold/p1/_demo"
REPORT="$(mktemp -d)/features_demo.md"
step() { printf '\n\033[1;36m=== %s ===\033[0m\n' "$*"; }

step "1. Quy mô dữ liệu MIMIC-IV v3.1 trên S3 (Bronze csv.gz → Silver Parquet)"
python tools/demo_bigdata_summary.py sizes
aws s3 ls --recursive --summarize --human-readable "s3://$BUCKET/silver/mimiciv/3.1/" | tail -2 | sed 's/^/  Silver hiện có trên S3: /'

step "2. Phễu thu gọn labevents và kế hoạch join (đã đo trên toàn bộ dữ liệu)"
python tools/demo_bigdata_summary.py funnel

step "3. Chạy THẬT job đặc trưng P1 trên toàn bộ dữ liệu: Spark local[$CORES]"
echo "  Spark UI: http://localhost:4040 (qua SSH tunnel). Đầu ra demo: $OUT"
export HG_SPARK_MASTER="local[$CORES]" HG_SHUFFLE_PARTITIONS="$((3 * CORES))"
t0=$(date +%s)
python -m data_spark.features --skip-verify --version v1_1 --out "$OUT" --report "$REPORT" 2>&1 | grep -vE "WARN|^\s*$" | tail -5 || true
t1=$(date +%s)
echo "  Thời gian job: $((t1 - t0)) giây"

step "4. Cổng chất lượng trên bảng Gold vừa tạo"
if [ -f "$REPORT" ]; then
  sed -n '3,7p' "$REPORT"
  rows=$(grep -oP 'Số dòng Gold: \K[0-9,]+' "$REPORT" | tr -d ,)
  pos=$(grep -oP 'Ca dương \(tử vong trong viện\): \K[0-9,]+' "$REPORT" | tr -d ,)
  if [ "$rows" = "73768" ] && [ "$pos" = "3588" ]; then
    echo -e "  \033[1;32mPASSED\033[0m: 73.768 dòng, 3.588 ca dương — khớp số đã kiểm chứng (configs, results/data/)."
  else
    echo -e "  \033[1;31mKHÁC\033[0m số đã kiểm chứng: $rows dòng, $pos ca dương (kỳ vọng 73768 / 3588)."
  fi
else
  echo "  Job không tạo báo cáo — xem log ở trên."
fi

step "5. Khả năng mở rộng (số đã đo, mỗi cấu hình ≥ 2 lần, lấy trung vị)"
python tools/demo_bigdata_summary.py scaling

aws s3 rm --recursive --quiet "${OUT/s3a:/s3:}/" || true
echo; echo "Đã xoá bảng Gold demo. Bản Gold chính không bị thay đổi."
