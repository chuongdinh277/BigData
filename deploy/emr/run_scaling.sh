#!/usr/bin/env bash
# Bước EMR (chạy trên node master qua command-runner.jar): đo strong scaling của job features P1
# trên YARN với 1, 2 node core (m4.large: 2 vCPU, 8 GB mỗi node; EMR không hỗ trợ m5.large), rồi chép kết quả
# (chỉ số liệu thời gian, không có dữ liệu bệnh nhân) lên S3.
#   bash run_scaling.sh <bucket> [repeats] ["2 4"] [6g]
#
# Chuẩn bị (từ thư mục gốc repo; script này, bootstrap.sh và gói mã lên s3://<bucket>/emr/):
#   tar --exclude=__pycache__ -czf hgcode.tgz configs contracts data_spark deploy/emr
#   aws s3 cp hgcode.tgz s3://<bucket>/emr/ && aws s3 cp deploy/emr/ s3://<bucket>/emr/ --recursive
# Tạo cụm 1 master m4.xlarge + 2 core m4.large (8 vCPU, vừa quota 16 vCPU khi EC2 web 8 vCPU vẫn chạy), tự tắt sau bước đo:
#   aws emr create-cluster --name hg-scaling --release-label emr-7.14.0 --applications Name=Spark \
#     --instance-groups InstanceGroupType=MASTER,InstanceCount=1,InstanceType=m4.xlarge \
#                       InstanceGroupType=CORE,InstanceCount=2,InstanceType=m4.large \
#     --use-default-roles --ec2-attributes SubnetId=<subnet> --auto-terminate \
#     --bootstrap-actions Path=s3://<bucket>/emr/bootstrap.sh --log-uri s3://<bucket>/emr/logs/ \
#     --steps 'Type=CUSTOM_JAR,Name=scaling,Jar=command-runner.jar,ActionOnFailure=TERMINATE_CLUSTER,Args=[bash,-c,aws s3 cp s3://<bucket>/emr/run_scaling.sh /tmp/r.sh && timeout 6000 bash /tmp/r.sh <bucket> 2]'
# Chi phí: m4.xlarge + 2 × m4.large (EC2 + phí EMR) khoảng 0,6 USD/giờ ở ap-southeast-2; một lượt đo dưới 1 giờ.
set -euo pipefail
BUCKET="${1:?Cần tên bucket}"
REPEATS="${2:-2}"
CORES="${3:-2 4}"          # tổng số core YARN cần đo = 2 × số node core (m4.large)
DRIVER_MEM="${4:-6g}"     # driver chạy trên master: master m4.large chỉ còn ~2 GB trống sau dịch vụ EMR, nên dùng m4.xlarge
mkdir -p "$HOME/hg" && cd "$HOME/hg"
aws s3 cp "s3://$BUCKET/emr/hgcode.tgz" . && tar xzf hgcode.tgz
export PYSPARK_PYTHON=python3 PYSPARK_DRIVER_PYTHON=python3 PYTHONUTF8=1
export PYTHONPATH="/usr/lib/spark/python:$(ls /usr/lib/spark/python/lib/py4j-*-src.zip)"
export HG_DATA_ROOT="s3://$BUCKET"     # đọc/ghi qua EMRFS (s3://), không cần tải hadoop-aws
export HG_DRIVER_MEMORY="$DRIVER_MEM" HG_YARN_EXEC_CORES=2 HG_YARN_EXEC_MEM=4g
mkdir -p results/benchmark && rm -f results/benchmark/scaling.csv
{ spark-submit --version 2>&1 | grep -m1 -i "version"; nproc; free -g | sed -n 2p; } > results/benchmark/emr_env.txt || true
python3 -m data_spark.scaling strong --master yarn --cores $CORES --repeats "$REPEATS" || true
aws s3 cp results/benchmark/ "s3://$BUCKET/emr/results/" --recursive --exclude "*" --include "scaling.csv" --include "emr_env.txt"
