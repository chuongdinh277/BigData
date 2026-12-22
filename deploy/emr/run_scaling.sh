#!/usr/bin/env bash
set -euo pipefail
BUCKET="${1:?Cần tên bucket}"
REPEATS="${2:-2}"
CORES="${3:-2 4}"
DRIVER_MEM="${4:-6g}"
mkdir -p "$HOME/hg" && cd "$HOME/hg"
aws s3 cp "s3://$BUCKET/emr/hgcode.tgz" . && tar xzf hgcode.tgz
export PYSPARK_PYTHON=python3 PYSPARK_DRIVER_PYTHON=python3 PYTHONUTF8=1
export PYTHONPATH="/usr/lib/spark/python:$(ls /usr/lib/spark/python/lib/py4j-*-src.zip)"
export HG_DATA_ROOT="s3://$BUCKET"
export HG_DRIVER_MEMORY="$DRIVER_MEM" HG_YARN_EXEC_CORES=2 HG_YARN_EXEC_MEM=4g
mkdir -p results/benchmark && rm -f results/benchmark/scaling.csv
{ spark-submit --version 2>&1 | grep -m1 -i "version"; nproc; free -g | sed -n 2p; } > results/benchmark/emr_env.txt || true
python3 -m data_spark.scaling strong --master yarn --cores $CORES --repeats "$REPEATS" || true
aws s3 cp results/benchmark/ "s3://$BUCKET/emr/results/" --recursive --exclude "*" --include "scaling.csv" --include "emr_env.txt"
