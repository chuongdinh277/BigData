#!/usr/bin/env bash
# Đưa các bảng MIMIC-IV 3.1 mà dự án dùng vào $HG_DATA_ROOT/bronze/mimiciv/3.1/{hosp,icu}/ rồi kiểm SHA256
# theo SHA256SUMS.txt của PhysioNet. Chỉ người có quyền truy cập PhysioNet (DUA) được chạy.
#
#   bash tools/local/download_mimic.sh <username-physionet>       # tải từ physionet.org (tự gõ mật khẩu khi wget hỏi)
#   bash tools/local/download_mimic.sh --from /mnt/d/mimic-iv-3.1 # đã có bản tải sẵn (thư mục chứa hosp/ và icu/)
#
# Mật khẩu chỉ gõ vào terminal khi được hỏi; không ghi vào file, không dán vào chat/AI.
set -euo pipefail
: "${HG_DATA_ROOT:?Đặt HG_DATA_ROOT trước (bootstrap_wsl.sh đã ghi vào ~/.bashrc)}"
DEST="$HG_DATA_ROOT/bronze/mimiciv/3.1"
BASE="https://physionet.org/files/mimiciv/3.1"
HOSP=(patients admissions diagnoses_icd d_icd_diagnoses d_labitems labevents omr transfers)
ICU=(icustays d_items chartevents)
mkdir -p "$DEST/hosp" "$DEST/icu"

files=(); for t in "${HOSP[@]}"; do files+=("hosp/$t.csv.gz"); done; for t in "${ICU[@]}"; do files+=("icu/$t.csv.gz"); done

if [ "${1:-}" = "--from" ]; then
  SRC="${2:?Thiếu thư mục nguồn}"
  for f in "${files[@]}"; do
    [ -f "$SRC/$f" ] || { echo "Thiếu $SRC/$f"; exit 1; }
    echo "chép $f"; cp -u "$SRC/$f" "$DEST/$f"
  done
  [ -f "$SRC/SHA256SUMS.txt" ] && cp -u "$SRC/SHA256SUMS.txt" "$DEST/"
else
  USER_PN="${1:?Dùng: download_mimic.sh <username-physionet> | --from <thư mục>}"
  read -r -s -p "Mật khẩu PhysioNet của $USER_PN: " PN_PASS; echo
  export WGETRC="$(mktemp)"; chmod 600 "$WGETRC"; trap 'rm -f "$WGETRC"' EXIT
  printf 'user=%s\npassword=%s\n' "$USER_PN" "$PN_PASS" > "$WGETRC"; unset PN_PASS
  wget -q -c -O "$DEST/SHA256SUMS.txt" "$BASE/SHA256SUMS.txt"
  for f in "${files[@]}"; do
    echo "tải $f"; wget -c --show-progress -q -O "$DEST/$f" "$BASE/$f"
  done
fi

if [ -f "$DEST/SHA256SUMS.txt" ]; then
  echo "Kiểm SHA256..."
  # SHA256SUMS.txt của PhysioNet ngăn cách mã và tên file bằng MỘT dấu cách; sha256sum -c cần hai → chuẩn hoá trước.
  (cd "$DEST" && grep -E "^[0-9a-f]{64} +($(IFS='|'; echo "${files[*]}"))$" SHA256SUMS.txt \
     | sed -E 's/^([0-9a-f]{64}) +/\1  /' | sha256sum -c -) || {
    echo "SAI SHA256 — xoá file hỏng rồi chạy lại (wget -c sẽ tải tiếp)."; exit 1; }
else
  echo "(không có SHA256SUMS.txt để kiểm — chỉ kiểm được khi tải từ physionet.org)"
fi
du -sh "$DEST"
echo "Xong. Tiếp theo: tmux new -s hg && bash tools/run_batch.sh SABC"
