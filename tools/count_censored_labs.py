"""Kiểm tra các giá trị xét nghiệm dạng bất đẳng thức bằng thống kê tổng hợp."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from pyspark.sql import functions as F

# Chạy được cả khi gọi `python tools/count_censored_labs.py` (thư mục gốc repo chưa nằm trên sys.path)
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from data_spark.common.io import load_yaml, read_table
from data_spark.common.session import get_spark
from data_spark.features import CENSORED_RE, parse_censored

TARGET_LABS = ("troponin_t", "inr", "ntprobnp")


def count_censored_labs(labevents, spark):
    config = load_yaml("configs/feature_items.yaml")["labs"]

    mapping = [
        (int(itemid), lab) for lab in TARGET_LABS for itemid in config[lab]["itemids"]
    ]

    lab_map = spark.createDataFrame(
        mapping,
        "itemid int, lab string",
    )

    selected = (
        labevents.select("itemid", "value", "valuenum")
        .join(F.broadcast(lab_map), "itemid", "inner")
        .withColumn(
            "is_censored",
            F.coalesce(
                F.col("value").rlike(CENSORED_RE),
                F.lit(False),
            ),
        )
        .withColumn(
            "missing_before",
            F.col("valuenum").isNull().cast("int"),
        )
    )

    parsed = parse_censored(selected)

    summary = parsed.groupBy("lab").agg(
        F.count("*").alias("total"),
        F.sum(F.col("is_censored").cast("int")).alias("censored_total"),
        F.sum(F.col("censored")).alias("censored_missing"),
        F.sum("missing_before").alias("missing_before"),
        F.sum(F.col("valuenum").isNull().cast("int")).alias("missing_after"),
    )

    targets = spark.createDataFrame(
        [(lab,) for lab in TARGET_LABS],
        "lab string",
    )

    return (
        targets.join(summary, "lab", "left")
        .fillna(
            0,
            subset=[
                "total",
                "censored_total",
                "censored_missing",
                "missing_before",
                "missing_after",
            ],
        )
        .withColumn(
            "censored_pct",
            F.when(
                F.col("total") > 0,
                F.round(
                    100.0 * F.col("censored_total") / F.col("total"),
                    2,
                ),
            ),
        )
        .orderBy("lab")
    )


def main():
    parser = argparse.ArgumentParser(description="Count censored laboratory values.")

    parser.add_argument("--root", required=True)

    parser.add_argument(
        "--fmt",
        choices=["bronze", "silver"],
        default="silver",
    )

    parser.add_argument(
        "--out",
        default="results/data/censored_labs_audit.json",
        help="Ghi bảng tổng hợp (không có dòng bệnh nhân) để commit làm bằng chứng",
    )

    args = parser.parse_args()

    spark = get_spark("hg-count-censored-labs")

    try:
        labs = read_table(
            spark,
            args.root,
            "labevents",
            args.fmt,
        )

        result = count_censored_labs(labs, spark)

        # Chỉ hiển thị số liệu thống kê tổng hợp.
        # Không hiển thị dữ liệu chi tiết của từng bệnh nhân.
        result.show(truncate=False)
        rows = [r.asDict() for r in result.collect()]
        Path(args.out).parent.mkdir(parents=True, exist_ok=True)
        Path(args.out).write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"Đã ghi {args.out}")

    finally:
        spark.stop()


if __name__ == "__main__":
    main()
