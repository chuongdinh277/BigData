#!/usr/bin/env bash
# Đưa số liệu TỔNG HỢP từ EC2 (hoặc máy cá nhân chạy với HG_DATA_ROOT) lên GitHub để cả nhóm đọc (notebook, web, báo cáo).
#
#   bash tools/publish_results.sh B        # sau lượt B (hoặc A / C / D)
#
# Chỉ commit thư mục results/ (số liệu tổng hợp, đã che ô < 10 ca). Trước khi commit, script:
#   1. chạy cổng kiểm tra tools/check_results.py cho lượt đó (sai là dừng),
#   2. quét results/ tìm cột định danh bệnh nhân (subject_id, hadm_id, stay_id) và file quá lớn,
#   3. in danh sách file sẽ commit để người chạy xem lại.
# Đăng nhập GitHub trên EC2 một lần (người chạy tự làm, không dán token vào chat/AI):
#   gh auth login     (chọn GitHub.com → HTTPS → Login with a web browser)  hoặc dùng fine-grained PAT khi git hỏi.
set -euo pipefail

STAGE="${1:?Dùng: bash tools/publish_results.sh A|B|C|D}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
export PYTHONUTF8=1

echo "== 1/3 Cổng kiểm tra lượt $STAGE"
python tools/check_results.py --stage "$STAGE"

echo "== 2/3 Quét dữ liệu nhạy cảm trong results/"
bad=$(grep -rlIiE '(^|[",;[:space:]])(subject_id|hadm_id|stay_id)([",;:[:space:]]|$)' results/ \
      --include='*.csv' --include='*.json' --include='*.tsv' 2>/dev/null || true)
if [ -n "$bad" ]; then
  echo "DỪNG: các file sau có cột định danh bệnh nhân, không được commit:"; echo "$bad"; exit 1
fi
big=$(find results -type f -size +5M 2>/dev/null || true)
if [ -n "$big" ]; then
  echo "DỪNG: file lớn hơn 5 MB (có thể là dữ liệu dòng, không phải số liệu tổng hợp):"; echo "$big"; exit 1
fi

echo "== 3/3 Commit và đẩy"
git pull --rebase --autostash -q origin main
git add results/
if git diff --cached --quiet; then echo "Không có thay đổi trong results/."; exit 0; fi
git diff --cached --stat | tail -n 25
commit="$(git rev-parse --short HEAD)"
WHERE="EC2"; [ -n "${HG_DATA_ROOT:-}" ] && WHERE="máy cá nhân"
git -c user.name="${GIT_AUTHOR_NAME:-heartguard-ec2}" -c user.email="${GIT_AUTHOR_EMAIL:-heartguard-ec2@users.noreply.github.com}" \
    commit -q -m "Kết quả lượt $STAGE chạy trên $WHERE (dữ liệu thật MIMIC-IV, số liệu tổng hợp) · mã $commit"
git push -q origin HEAD:main
echo "Đã đẩy: $(git log --oneline -1)"
