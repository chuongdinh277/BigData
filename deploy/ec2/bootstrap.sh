#!/usr/bin/env bash
set -euo pipefail

REPO_URL="${REPO_URL:-https://github.com/chuongdinh277/BigData.git}"
APP_DIR="${APP_DIR:-$HOME/HeartGuard-AI}"

sudo apt-get update -y
sudo apt-get install -y --no-install-recommends openjdk-17-jdk-headless git make curl ca-certificates \
  software-properties-common tmux htop unzip libgomp1
if ! command -v python3.12 >/dev/null; then
  sudo add-apt-repository -y ppa:deadsnakes/ppa && sudo apt-get update -y
fi
sudo apt-get install -y python3.12 python3.12-venv
if ! command -v aws >/dev/null; then
  curl -fsSL "https://awscli.amazonaws.com/awscli-exe-linux-$(uname -m).zip" -o /tmp/awscli.zip
  unzip -q -o /tmp/awscli.zip -d /tmp && sudo /tmp/aws/install && rm -rf /tmp/aws /tmp/awscli.zip
fi
if ! command -v docker >/dev/null; then
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker "$USER"
fi

[ -d "$APP_DIR/.git" ] || git clone "$REPO_URL" "$APP_DIR"
cd "$APP_DIR"
python3.12 -m venv ~/venv-hg
source ~/venv-hg/bin/activate
pip install --upgrade pip
pip install -r requirements-dev.txt
cp -n .env.example .env || true
sudo mkdir -p /var/tmp/spark-local /var/tmp/spark-events && sudo chown -R "$USER" /var/tmp/spark-local /var/tmp/spark-events

echo
echo "Xong. Đăng xuất/đăng nhập lại để dùng docker không cần sudo. Tiếp theo:"
echo "  source ~/venv-hg/bin/activate && cd $APP_DIR && make check-aws && make test"
