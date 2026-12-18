"""Module quan sát dữ liệu: hồ sơ, SLO, phát hiện, chẩn đoán, tác động, khắc phục — trên dữ liệu giả."""
import copy

import numpy as np
import pandas as pd
import pytest

from observability.contract import Contract, tasks_using
from observability.diagnose import CAUSES, REMEDIATION, diagnose, impact, remediate
from observability.incidents import Incident, IncidentLog
from observability.monitor import PASS, Monitor, alerts, load_slos
from observability.profile import merge, profile_pandas
from observability.simulate import SCENARIOS, build_reference, clean_batch, clean_stream, run_trial

ROWS = 1500


@pytest.fixture(scope="module")
def setup():
    slos = copy.deepcopy(load_slos())
    slos["reference"]["psi_null_boot"] = 60          # nhanh hơn cho test
    c = Contract.load("p1")
    ref, ref_df = build_reference(c, slos, 3, ROWS)
    return slos, c, ref


def test_contract_lineage_map():
    for t in ("p1", "p2", "p3"):
        c = Contract.load(t)
        assert c.label in c.columns and c.features
        assert all(f in c.source for f in c.features)
    c = Contract.load("p1")
    assert c.source["creatinine_max"] == "labevents" and c.family["creatinine_max"] == "creatinine"
    assert c.source["hr_mean"] == "chartevents"
    assert c.ranges["creatinine_first"] == (0.1, 25)
    assert tasks_using("creatinine_first") == ["P1", "P2", "P3"]
    assert tasks_using("in_icu_24h") == ["P1"]


def test_profile_merge_equals_concat():
    c = Contract.load("p1")
    a, _, _ = clean_batch(c, 1, 1, 400)
    b, _, _ = clean_batch(c, 2, 1, 300)
    edges = {"age": [60.0, 70.0, 80.0], "creatinine_max": [1.0, 2.0]}
    m = merge([profile_pandas(a, c, edges), profile_pandas(b, c, edges)])
    whole = profile_pandas(pd.concat([a, b], ignore_index=True), c, edges)
    assert m["rows"] == whole["rows"] == len(a) + len(b)
    for col in ("age", "creatinine_max", "lactate_first"):
        for k in ("n", "null", "oor", "hist"):
            assert m["num"][col][k] == whole["num"][col][k]
        assert m["num"][col]["sum"] == pytest.approx(whole["num"][col]["sum"])
    assert m["label"] == whole["label"]
    assert m["cat"]["race_group"] == whole["cat"]["race_group"]


def test_profile_has_no_patient_rows():
    c = Contract.load("p1")
    d, _, _ = clean_batch(c, 1, 1, 200)
    p = profile_pandas(d, c, {})
    flat = repr(p)
    assert str(int(d["hadm_id"].iloc[0])) not in flat and str(int(d["subject_id"].iloc[0])) not in flat


def test_clean_batches_raise_no_alert(setup):
    slos, c, ref = setup
    flags = clean_stream(ref, slos, seed=11, n=12, rows=ROWS)
    assert sum(f["ours"] for f in flags) == 0, [f["checks"] for f in flags if f["ours"]]


@pytest.mark.parametrize("sc", [s for s in SCENARIOS if s.name != "distribution_shift_mild"], ids=lambda s: s.name)
def test_incident_detected_and_diagnosed(setup, sc):
    slos, c, ref = setup
    inc, first, _ = run_trial(sc, ref, None, slos, seed=4242, rows=ROWS)
    assert inc.detected_at is not None, sc.name
    assert inc.top_causes[0] == sc.true_cause, (sc.name, inc.top_causes)
    assert inc.remediation
    assert inc.ttdiag_min is not None and inc.ttdiag_min >= 0
    if sc.fn is None:      # lô trễ: phát hiện sau hạn + dung sai SLO, trong một chu kỳ kiểm tra
        lim = slos["slos"]["freshness"]["max_delay_minutes"] + slos["batch"]["freshness_poll_minutes"]
        assert slos["slos"]["freshness"]["max_delay_minutes"] < inc.ttd_min <= lim + 0.01   # + thời gian tính
    # cổng hiện có (B0) không bao giờ phát hiện sớm hơn hệ đề xuất
    if first["B0_gates"] is not None:
        assert first["ours"] <= first["B0_gates"]


def test_freshness_poll(setup):
    slos, c, ref = setup
    mon = Monitor(ref, slos)
    last = pd.Timestamp("2180-01-01 00:00")
    ok = mon.poll_freshness(last + pd.Timedelta(minutes=80), last)
    late = mon.poll_freshness(last + pd.Timedelta(minutes=95), last)
    assert ok[0]["status"] == PASS and late[0]["status"] == "FAIL"


def test_unit_change_impact_and_blocking(setup):
    slos, c, ref = setup
    d, m, bt = clean_batch(c, 300, 9, ROWS)
    for col in ("creatinine_first", "creatinine_min", "creatinine_max"):
        d[col] = d[col] * 88.4
    p = profile_pandas(d, c, ref.edges)
    ch = Monitor(ref, slos).evaluate(p, m, bt)
    hyp = diagnose(ch, p, ref, m)
    assert hyp[0]["cause"] == "unit_change" and hyp[0]["stage"] == "silver"
    imp = impact(hyp[0], p, ref, importance={"creatinine_max": 3.0, "age": 1.0})
    assert imp["block_publish"] and imp["severity"] == "HIGH"
    assert imp["tasks"] == ["P1", "P2", "P3"]
    assert imp["importance_share"] == pytest.approx(0.75)
    assert 0.8 < imp["rows_share"] <= 1.0


def test_partial_load_localised_to_stage(setup):
    slos, c, ref = setup
    d, m, bt = clean_batch(c, 301, 9, ROWS)
    d = d.iloc[: ROWS // 3]
    for st in ("cohort", "features", "gold"):
        m["stage_rows"][st] = len(d)
    p = profile_pandas(d, c, ref.edges)
    hyp = diagnose(Monitor(ref, slos).evaluate(p, m, bt), p, ref, m)
    assert hyp[0]["cause"] == "partial_load" and hyp[0]["stage"] == "cohort"


def test_every_cause_has_remediation():
    assert set(CAUSES) == set(REMEDIATION)
    assert all(remediate({"cause": k}) for k in CAUSES)


def test_incident_log_mttd():
    log = IncidentLog()
    t = pd.Timestamp("2180-01-01")
    log.add(Incident("a", "s", "x", t, t + pd.Timedelta(minutes=10), t + pd.Timedelta(minutes=10, seconds=6), top_causes=["x"]))
    log.add(Incident("b", "s", "x", t, t + pd.Timedelta(minutes=30), t + pd.Timedelta(minutes=30, seconds=2), top_causes=["y", "x"]))
    log.add(Incident("c", "s", "x", t))           # không phát hiện
    s = log.summary().iloc[0]
    assert s["n"] == 3 and s["detected"] == pytest.approx(2 / 3)
    assert s["mttd_min"] == pytest.approx(20) and s["mttdiag_s"] == pytest.approx(4)
    assert s["top1"] == pytest.approx(0.5) and s["top3"] == pytest.approx(1.0)


def test_spark_profile_matches_pandas(spark):
    from observability.profile import profile_spark
    c = Contract.load("p1")
    d, _, _ = clean_batch(c, 5, 2, 600)
    d = pd.concat([d, d.iloc[:7]], ignore_index=True)        # 7 khoá lặp
    edges = {"age": [60.0, 70.0, 80.0], "lactate_max": [1.0, 2.0, 3.0], "hr_mean": [80.0, 90.0]}
    pp = profile_pandas(d, c, edges)
    sdf = spark.createDataFrame(d.astype({"admittime": "datetime64[us]", "prediction_time": "datetime64[us]"}))
    ps = profile_spark(sdf.repartition(3), c, edges, engine="rdd")
    assert ps["rows"] == pp["rows"] and ps["dup_keys"] == pp["dup_keys"] == 7
    assert ps["label"] == pp["label"] and ps["bad_prediction_time"] == pp["bad_prediction_time"] == 0
    for col in edges:
        assert ps["num"][col]["hist"] == pp["num"][col]["hist"]
        assert ps["num"][col]["sum"] == pytest.approx(pp["num"][col]["sum"])
    assert ps["cat"]["insurance"] == pp["cat"]["insurance"]
