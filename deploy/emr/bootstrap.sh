#!/usr/bin/env bash
# Bootstrap cho mọi node EMR: job features chỉ cần thêm pyyaml (pyspark có sẵn trong /usr/lib/spark).
# Amazon Linux 2023 thường có sẵn PyYAML (cloud-init dùng); thiếu thì cài từ dnf, cuối cùng mới dùng pip.
set -uo pipefail
python3 -c "import yaml" 2>/dev/null && exit 0
sudo dnf install -y -q python3-pyyaml && exit 0
sudo python3 -m ensurepip 2>/dev/null; sudo python3 -m pip install -q "pyyaml>=6.0"
