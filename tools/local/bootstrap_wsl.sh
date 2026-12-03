#!/usr/bin/env bash
# Cài môi trường trong Ubuntu (WSL "heartguard") để chạy pipeline trên dữ liệu thật, không AWS:
# Java 17, Python 3.12 + venv (~/venv-hg), tmux. Mã nguồn dùng thẳng repo trên ổ D: (/mnt/d/...) để results/
# ghi ra là thấy ngay trên Windows; DỮ LIỆU đặt trong ổ ảo Linux (~/hg-data, nằm trên D:\WSL) vì đọc/ghi
# Parquet qua /mnt/d chậm hơn nhiều lần.
#     bash "/mnt/d/Dự Án/HeartGuard-AI/tools/local/bootstrap_wsl.sh"
set -euo pipefail
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
DATA="${HG_DATA_ROOT:-$HOME/hg-data}"

sudo apt-get update -y
sudo apt-get install -y --no-install-recommends openjdk-17-jdk-headless python3 python3-venv python3-dev \
  build-essential git make wget curl ca-certificates tmux htop
PY=python3
$PY -c 'import sys; assert sys.version_info[:2] <= (3, 12), sys.version' 2>/dev/null || {
  # Ubuntu 24.04 có sẵn 3.12; bản mới hơn thì cài 3.12 riêng (Spark 3.5 chỉ hỗ trợ tới 3.12)
  sudo apt-get install -y software-properties-common && sudo add-apt-repository -y ppa:deadsnakes/ppa
  sudo apt-get update -y && sudo apt-get install -y python3.12 python3.12-venv python3.12-dev; PY=python3.12; }

[ -d ~/venv-hg ] || $PY -m venv ~/venv-hg
# shellcheck disable=SC1090
source ~/venv-hg/bin/activate
pip install --upgrade pip
pip install -r "$REPO/requirements-dev.txt"

mkdir -p "$DATA/bronze/mimiciv/3.1" "$DATA/_spark-tmp"
JAVA_HOME_17="$(dirname "$(dirname "$(readlink -f "$(command -v java)")")")"
PROFILE_LINE="export HG_DATA_ROOT=$DATA JAVA_HOME=$JAVA_HOME_17 PYTHONUTF8=1"
grep -qxF "$PROFILE_LINE" ~/.bashrc || echo "$PROFILE_LINE" >> ~/.bashrc
grep -qxF "source ~/venv-hg/bin/activate" ~/.bashrc || echo "source ~/venv-hg/bin/activate" >> ~/.bashrc

echo
echo "Xong. Dữ liệu sẽ nằm ở $DATA (ổ ảo trên D:\\WSL). Mở terminal mới rồi:"
echo "  cd \"$REPO\""
echo "  bash tools/local/download_mimic.sh <tên-đăng-nhập-physionet>     # hoặc --from <thư mục đã tải sẵn>"
echo "  bash tools/local/smoke_test.sh                                     # thử cả chuỗi trên dữ liệu giả (~10 phút)"
echo "  tmux new -s hg   rồi   bash tools/run_batch.sh SABC                 # chạy thật, qua đêm"
