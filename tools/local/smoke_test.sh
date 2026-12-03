#!/usr/bin/env bash
# Chạy thử TOÀN BỘ chuỗi S → A → B → C → D → R trên MIMIC GIẢ, trong một bản sao repo riêng
# (~/hg-smoke/repo), để chắc chắn máy và mã đã sẵn sàng trước khi chạy dữ liệu thật qua đêm.
# Không đụng results/, artifacts/ của repo thật, không đụng $HG_DATA_ROOT thật.
#
#   bash tools/local/smoke_test.sh            # ~10–20 phút
#   PATIENTS=300 bash tools/local/smoke_test.sh
set -uo pipefail
SRC="$(cd "$(dirname "$0")/../.." && pwd)"
WORK="${SMOKE_DIR:-$HOME/hg-smoke}"
PATIENTS="${PATIENTS:-600}"

rm -rf "$WORK" && mkdir -p "$WORK/data/bronze/mimiciv/3.1"
echo "== Chép repo sang $WORK/repo"
tar -C "$SRC" --exclude=.venv --exclude=node_modules --exclude=artifacts --exclude=reports \
    --exclude='frontend/dist' --exclude='report/*.pdf' -cf - . | (mkdir -p "$WORK/repo" && tar -C "$WORK/repo" -xf -)
cd "$WORK/repo"
rm -rf results/trust results/benchmark

echo "== Tạo MIMIC giả ($PATIENTS bệnh nhân)"
python tools/make_synthetic_mimic.py --patients "$PATIENTS" --out "$WORK/data/bronze/mimiciv/3.1" || exit 1

export HG_SMOKE=1 HG_DATA_ROOT="$WORK/data" HG_DRIVER_MEMORY="${HG_DRIVER_MEMORY:-4g}" HG_SHUFFLE_PARTITIONS=8
export BENCH_CORES="1 2" BENCH_WEAK_CORES="1 2"
rc=0
for b in SABC D R; do
  echo; echo "================ lượt $b ================"
  bash tools/run_batch.sh "$b" || rc=1
done

echo; echo "================ TỔNG HỢP ================"
cat reports/runs/*/summary.tsv | grep -v '^lượt' | sort -u | column -t -s $'\t' | cut -c1-110
fails=$(cat reports/runs/*/summary.tsv | awk -F'\t' '$3=="LỖI"' | wc -l)
if [ "$fails" -gt 0 ] || [ "$rc" != 0 ]; then
  echo; echo "CÓ $fails BƯỚC LỖI — xem log trong $WORK/repo/reports/runs/*/ (gửi log cho người sửa mã, log không chứa dữ liệu thật)."
  exit 1
fi
echo; echo "SẴN SÀNG: mọi bước chạy được. Chạy thật: tmux new -s hg  →  bash tools/run_batch.sh SABC"
