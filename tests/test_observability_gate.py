"""Cổng giám sát trong pipeline: mốc tham chiếu, chặn lô, nhật ký, che ô nhỏ, API quản trị — trên dữ liệu giả."""
import copy
import json

import numpy as np
import pytest

from data_spark import pipeline_runner as pr
from observability import gate
from observability.contract import Contract
from observability.monitor import load_slos
from observability.simulate import SCENARIOS, clean_batch

INJECT = {s.name: s.fn for s in SCENARIOS}


@pytest.fixture(scope="module")
def slos():
    s = copy.deepcopy(load_slos())
    s["reference"]["psi_null_boot"] = 40
    return s


def run(tmp, slos, k, scenario=None, task="p1", publish_ok=True, **kw):
    df, man, _ = clean_batch(Contract.load(task), k, 5, 900)
    if scenario:
        df, man = INJECT[scenario](df, man, np.random.default_rng(k))
    store = gate.JsonStore(tmp / "private")
    res = gate.assess(df, task=task, store=store, steps=man["steps"], stage_rows=man["stage_rows"], version="t",
                      slos=slos, **kw)
    return gate.finalize(res, store=store, key=task, published=publish_ok and not res["blocked"],
                         quality_status="PASSED" if publish_ok else "FAILED", public_dir=tmp / "public")


def read(p):
    return json.loads(p.read_text(encoding="utf-8"))


def test_baseline_then_clean_then_incident_is_blocked(tmp_path, slos):
    assert run(tmp_path, slos, 0)["status"] == "BASELINE"
    ok = run(tmp_path, slos, 1)
    assert ok["status"] in ("PASS", "WARN") and ok["published"]
    ref = read(tmp_path / "private/reference.json")
    n_hist = len(read(tmp_path / "private/history.json"))

    bad = run(tmp_path, slos, 2, "unit_change")
    assert bad["status"] == "BLOCKED" and not bad["published"]
    assert bad["causes"][0]["cause"] == "unit_change"
    assert bad["causes"][0]["impact"]["tasks"] == ["P1", "P2", "P3"] and bad["causes"][0]["remediation"]
    assert read(tmp_path / "private/reference.json") == ref, "lô lỗi không được làm bẩn mốc tham chiếu"
    assert len(read(tmp_path / "private/history.json")) == n_hist

    assert run(tmp_path, slos, 3)["published"], "lô sạch sau sự cố phải phát hành được"
    assert [r["blocked"] for r in read(tmp_path / "public/p1.json")["runs"]] == [False, False, True, False]


def test_first_batch_still_checked_against_contract(tmp_path, slos):
    bad = run(tmp_path, slos, 0, "leakage_column")
    assert bad["status"] == "BLOCKED" and bad["causes"][0]["cause"] == "leakage_column"
    assert not (tmp_path / "private/reference.json").exists(), "lô lỗi không được thành mốc"


def test_quality_failure_never_becomes_baseline(tmp_path, slos):
    r = run(tmp_path, slos, 0, publish_ok=False)
    assert not r["published"] and r["quality_status"] == "FAILED"
    assert not (tmp_path / "private/reference.json").exists()


def test_new_baseline_replaces_reference(tmp_path, slos):
    run(tmp_path, slos, 0)
    assert run(tmp_path, slos, 1, "partial_load")["status"] == "BLOCKED"
    assert run(tmp_path, slos, 1, "partial_load", new_baseline=True)["status"] == "BASELINE"


def test_stale_snapshot_detected_against_last_published(tmp_path, slos):
    run(tmp_path, slos, 0)
    r = run(tmp_path, slos, 1, "stale_source")
    assert "stale_source" in [c["cause"] for c in r["causes"]] and r["status"] == "WARN"


def test_public_log_has_no_profile_and_masks_small_counts(tmp_path, slos):
    run(tmp_path, slos, 0)
    text = (tmp_path / "public/p1.json").read_text(encoding="utf-8")
    assert "hist" not in text and "max_admittime" not in text and '"sumsq"' not in text
    rec = {"rows": 500, "checks": [{"pillar": "volume", "check": "duplicate_keys", "status": "FAIL", "observed": 3}],
           "causes": [{"cause": "duplicate_load", "evidence": "3 khoá lặp trên 500 dòng", "impact": {"rows_affected": 3, "rows_share": .006}}]}
    r = gate.redact(rec)
    assert r["checks"][0]["observed"] == "<10" and r["causes"][0]["evidence"].startswith("<10 khoá")
    assert r["causes"][0]["impact"] == {"rows_affected": "<10", "rows_share": None}
    assert rec["checks"][0]["observed"] == 3


def test_monitor_error_is_visible_and_does_not_block(tmp_path, slos, monkeypatch):
    monkeypatch.setattr(gate, "diagnose", lambda *a, **k: 1 / 0)
    r = run(tmp_path, slos, 0)
    assert r["status"] == "ERROR" and not r["blocked"] and "ZeroDivisionError" in r["error"]


def test_sample_and_synthetic_runs_use_their_own_reference(monkeypatch):
    monkeypatch.delenv("HG_SMOKE", raising=False)
    assert gate.batch_key("p1") == "p1" and gate.batch_key("P1", 0.01) == "p1_sample_0.01"
    monkeypatch.setenv("HG_SMOKE", "1")
    assert gate.batch_key("p2") == "p2_synthetic"


@pytest.mark.parametrize("task", ["p1", "p2"])
def test_pipeline_step_failure_is_logged(tmp_path, monkeypatch, task):
    monkeypatch.setattr(gate, "PUBLIC_DIR", tmp_path)
    monkeypatch.setattr(pr, "run_step", lambda name, cmd, dry: {"step": name, "status": "FAILED(exit 1)", "seconds": 2.0})
    assert pr.main(["--task", task, "--steps", "features"]) == 1
    r = read(tmp_path / f"{gate.batch_key(task)}.json")["runs"][-1]
    assert r["blocked"] and r["causes"][0]["cause"] == "pipeline_failure" and "features" in r["causes"][0]["evidence"]


def test_blocked_discharge_batch_not_logged_twice(tmp_path, monkeypatch):
    monkeypatch.setattr(gate, "PUBLIC_DIR", tmp_path)
    monkeypatch.setattr(pr, "run_step", lambda name, cmd, dry: {"step": name, "status": f"FAILED(exit {gate.EXIT_BLOCKED})", "seconds": 2.0})
    assert pr.main(["--task", "p3", "--steps", "features"]) == 1
    assert not list(tmp_path.glob("*.json"))


def test_new_baseline_flag_reaches_discharge_job():
    p = pr.resolve_paths(pr.load_yaml("configs/data.yaml"), "v1", None)
    on = dict(pr.discharge_commands("p2", ["features"], p, version="v1", new_baseline=True))["features"]
    off = dict(pr.discharge_commands("p2", ["features"], p, version="v1"))["features"]
    assert "--new-baseline" in on and "--new-baseline" not in off


def test_spark_batch_through_hadoop_store(spark, tmp_path, slos):
    """Lô Spark và nơi lưu qua Hadoop FileSystem (đường đi của s3a://, ở đây dùng file://)."""
    def to_spark(session, d):
        return session.createDataFrame(d.astype({"admittime": "datetime64[us]", "prediction_time": "datetime64[us]"}))

    df, man, _ = clean_batch(Contract.load("p1"), 0, 5, 400)
    store = gate.JsonStore((tmp_path / "priv").as_uri(), spark)
    res = gate.assess(to_spark(spark, df), task="p1", store=store, steps=man["steps"], stage_rows=man["stage_rows"], slos=slos)
    assert res["record"]["status"] == "BASELINE", res["record"]
    gate.finalize(res, store=store, key="p1", published=True, public_dir=tmp_path / "public")
    again = gate.assess(to_spark(spark, df), task="p1", store=store, steps=man["steps"], stage_rows=man["stage_rows"], slos=slos)
    assert again["record"]["status"] == "PASS" and again["record"]["rows"] == len(df)


def test_admin_api_serves_log(tmp_path, slos, monkeypatch):
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    from backend.app.routers import admin
    from backend.app.auth import require_admin
    monkeypatch.setattr(admin, "RESULTS", tmp_path / "results")
    monkeypatch.setattr(admin, "REPO_ROOT", tmp_path)
    app = FastAPI()
    app.include_router(admin.router)
    app.dependency_overrides[require_admin] = lambda: "admin"
    c = TestClient(app)
    empty = c.get("/admin/observability").json()
    assert empty == {"demo": False, "batches": [], "evaluation": None}

    run(tmp_path, slos, 0)
    run(tmp_path, slos, 1, "partial_load")
    dst = tmp_path / "artifacts/demo_observability"
    dst.mkdir(parents=True)
    (tmp_path / "public/p1.json").replace(dst / "p1.json")
    demo = c.get("/admin/observability").json()
    assert demo["demo"] is True and demo["batches"][0]["runs"][0]["status"] == "BLOCKED", "lô mới nhất đứng đầu"
    assert demo["batches"][0]["runs"][0]["pillars"]["volume"] == "FAIL"
    assert demo["batches"][0]["schedule"]["enabled"] is False

    real = tmp_path / "results/observability/pipeline"
    real.mkdir(parents=True)
    doc = read(dst / "p1.json")
    doc["runs"][-1].update(max_gap_minutes=90, finished_at="2020-01-01T00:00:00+00:00")
    (real / "p1.json").write_text(json.dumps(doc), encoding="utf-8")
    live = c.get("/admin/observability").json()
    assert live["demo"] is False and live["batches"][0]["schedule"]["late"] is True


def test_admin_api_requires_key():
    from backend.app.auth import require_admin
    from backend.app.routers import admin
    assert any(d.dependency is require_admin for d in admin.router.dependencies)
