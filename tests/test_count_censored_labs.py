import os

import pytest

pytest.importorskip("pyspark")

from tools.count_censored_labs import count_censored_labs


@pytest.fixture(scope="module")
def spark():
    os.environ.setdefault("HG_LOCAL", "1")

    from data_spark.common.session import get_spark

    return get_spark("test-count-censored-labs")


def test_count_censored_labs(spark):
    df = spark.createDataFrame(
        [
            (51003, "<0.01", None),
            (51003, "< 0.03", None),
            (51003, "0.25", 0.25),
            (51003, "NEG", None),
            (51237, ">10", None),
            (50963, "<5", None),
            (50963, "100", 100.0),
            (99999, "<1", None),
        ],
        "itemid int, value string, valuenum double",
    )

    rows = {row["lab"]: row for row in count_censored_labs(df, spark).collect()}

    troponin = rows["troponin_t"]

    assert troponin["total"] == 4
    assert troponin["censored_total"] == 2
    assert troponin["censored_missing"] == 2
    assert troponin["missing_before"] == 3
    assert troponin["missing_after"] == 1
    assert troponin["censored_pct"] == 50.0

    assert rows["inr"]["censored_total"] == 1
    assert rows["ntprobnp"]["censored_total"] == 1
    assert len(rows) == 3


def test_absent_lab_has_zero_count(spark):
    df = spark.createDataFrame(
        [(51003, "0.25", 0.25)],
        "itemid int, value string, valuenum double",
    )

    rows = {row["lab"]: row for row in count_censored_labs(df, spark).collect()}

    assert rows["inr"]["total"] == 0
    assert rows["inr"]["censored_total"] == 0
    assert rows["inr"]["censored_pct"] is None
