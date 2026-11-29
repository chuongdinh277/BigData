"""Giá trị bị chặn của máy xét nghiệm ("<0.01", ">60") phải được đọc thành số, không bị coi là thiếu.

Trước Dataset v1.1: troponin T mất 31.2% phép đo (24,073/77,209) và eGFR OMR thiếu 99.9% vì lỗi này.
"""
from __future__ import annotations

import os

import pytest

pyspark = pytest.importorskip("pyspark")


@pytest.fixture(scope="module")
def spark():
    os.environ.setdefault("HG_LOCAL", "1")
    from data_spark.common.session import get_spark
    s = get_spark("test-censored")
    yield s


def test_parse_censored_fills_valuenum_and_flags(spark):
    from data_spark.features import parse_censored
    df = spark.createDataFrame(
        [("<0.01", None), ("< 0.03", None), (">60", None), ("0.25", 0.25), ("NEG", None), ("<=5", None)],
        "value string, valuenum double")
    rows = parse_censored(df).collect()
    got = [(r["valuenum"], r["censored"]) for r in rows]
    assert got == [(0.01, 1), (0.03, 1), (60.0, 1), (0.25, 0), (None, 0), (5.0, 1)]


def test_parse_censored_without_value_column_is_noop(spark):
    from data_spark.features import parse_censored
    df = spark.createDataFrame([(1.0,)], "valuenum double")
    out = parse_censored(df).collect()[0]
    assert out["valuenum"] == 1.0 and out["censored"] == 0


def test_omr_egfr_censored_has_lineage_evidence(spark):
    """eGFR ">60" phải vừa có giá trị trong đặc trưng, vừa có bằng chứng nguồn trong lineage;
    nếu không, kiểm tra rò rỉ báo uncovered_feature_values (lỗi lần chạy 29/11)."""
    import datetime as dt

    from data_spark.features import omr_features
    from data_spark.quality import _lineage_omr

    base = spark.createDataFrame([(1, 10, dt.datetime(2020, 5, 1, 8, 0))], "subject_id long, hadm_id long, admittime timestamp")
    omr = spark.createDataFrame(
        [(1, dt.date(2020, 3, 1), 1, "eGFR", ">60"), (1, dt.date(2020, 2, 1), 1, "BMI (kg/m2)", "27.5")],
        "subject_id long, chartdate date, seq_num int, result_name string, result_value string")
    feats = omr_features(base, omr).collect()[0]
    assert feats["omr_egfr_last"] == 60.0 and feats["omr_bmi_last"] == 27.5
    lin = {r["feature_name"] for r in _lineage_omr(base, omr).collect()}
    assert {"omr_egfr_last", "omr_bmi_last"} <= lin
