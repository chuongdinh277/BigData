#!/usr/bin/env bash
set -uo pipefail
python3 -c "import yaml" 2>/dev/null && exit 0
sudo dnf install -y -q python3-pyyaml && exit 0
sudo python3 -m ensurepip 2>/dev/null; sudo python3 -m pip install -q "pyyaml>=6.0"
