"""Test cho các phần vá sau lượt chấm điểm: conformal + năng lực review, kiểm định đa so sánh nhóm phụ,
giải thích đặc trưng ngược chiều, drift do cách ghi dữ liệu, thiếu dữ liệu MNAR, nhật ký append-only."""
from __future__ import annotations

import numpy as np
import pandas as pd
import pytest

from trustworthy_ai.review import (build_rules, capacity_queue, confidence_validation_by_reason, conformal_fit,
                                   conformal_report, conformal_sets, flag_cases)
from trustworthy_ai.subgroup import adjust_pvalues, subgroup_tests


def _probs(n=4000, prev=0.1, seed=0):
    rng = np.random.default_rng(seed)
    y = (rng.random(n) < prev).astype(int)
    z = rng.normal(0, 1, n) + 1.5 * y - 2.2
    return y, 1 / (1 + np.exp(-z))


# ---------------------------------------------------------------- MT7: conformal + năng lực
def test_conformal_coverage_per_class_on_fresh_data():
    y_cal, p_cal = _probs(seed=1)
    y_new, p_new = _probs(seed=2)
    conf = conformal_fit(y_cal, p_cal, alpha=0.1)
    rep = conformal_report(y_new, p_new, conf)
    # bảo đảm 1 − α theo TỪNG lớp (sai lệch nhỏ do mẫu hữu hạn)
    assert rep["coverage_class0"] >= 0.87 and rep["coverage_class1"] >= 0.87
    assert abs(rep["share_ambiguous"] + rep["share_empty"] + rep["share_singleton"] - 1) < 1e-9
    in0, in1 = conformal_sets(p_new, conf)
    assert ((in0 & in1).mean() - rep["share_ambiguous"]) < 1e-12


def test_capacity_caps_high_risk_share_and_adds_conformal_flag():
    y, p = _probs(prev=0.25, seed=3)
    X = pd.DataFrame({"age": np.full(len(y), 70.0), "creatinine_first": 1.0, "creatinine_missing": 0})
    thr = {"low_medium": 0.05, "medium_high": float(np.quantile(p, 0.5))}   # ngưỡng F1 "quá thấp": 50% ca
    rules = build_rules(thresholds=thr, X_train=X, p_train=p, y_train=y, high_risk_capacity=0.15, conformal_alpha=0.1)
    assert rules["high_risk_threshold"] > thr["medium_high"]
    assert abs((p >= rules["high_risk_threshold"]).mean() - 0.15) < 0.01
    assert rules["near_threshold_lower"] == pytest.approx(rules["high_risk_threshold"] * 0.75)
    flags = flag_cases(X, p, rules)
    assert flags["reasons"].map(lambda r: "CONFORMAL_AMBIGUOUS" in r).any()
    rows = {r["reason"]: r for r in confidence_validation_by_reason(y, p, flags)}
    assert "CONFORMAL_AMBIGUOUS" in rows and "brier_scaled_ratio" in rows["CONFORMAL_AMBIGUOUS"]
    q = capacity_queue(flags, p, y, 0.10)
    assert q["n_reviewed"] == round(0.10 * len(y))
    assert q["positive_rate_reviewed"] > y.mean()          # ưu tiên ca nguy cơ cao → tỷ lệ dương cao hơn nền


def test_capacity_does_not_change_threshold_when_under_capacity():
    y, p = _probs(seed=4)
    X = pd.DataFrame({"age": np.full(len(y), 70.0), "creatinine_first": 1.0, "creatinine_missing": 0})
    thr = {"low_medium": 0.05, "medium_high": float(np.quantile(p, 0.95))}
    rules = build_rules(thresholds=thr, X_train=X, p_train=p, high_risk_capacity=0.15)
    assert rules["high_risk_threshold"] == thr["medium_high"]


# ---------------------------------------------------------------- MT6: đa so sánh
def test_adjust_pvalues_holm_and_bh():
    p = np.array([0.01, 0.04, 0.03, np.nan, 0.5])
    holm, bh = adjust_pvalues(p, "holm"), adjust_pvalues(p, "bh")
    assert np.isnan(holm[3]) and np.isnan(bh[3])
    np.testing.assert_allclose(holm[[0, 2, 1, 4]], [0.04, 0.09, 0.09, 0.5])
    np.testing.assert_allclose(bh[[0, 2, 1, 4]], [0.04, 0.04 * 4 / 3, 0.04 * 4 / 3, 0.5])
    assert np.all(holm[~np.isnan(p)] >= bh[~np.isnan(p)] - 1e-12)


def test_subgroup_tests_find_miscalibrated_group_only():
    rng = np.random.default_rng(5)
    n = 6000
    g = rng.choice(["A", "B", "C"], n)
    p = rng.uniform(0.05, 0.4, n)
    y = (rng.random(n) < np.where(g == "C", np.clip(p * 1.8, 0, 1), p)).astype(int)   # C bị đánh giá thấp
    res = subgroup_tests(pd.DataFrame({"nhom": g}), y, p)
    t = pd.DataFrame(res["tests"]).set_index("group")
    assert t.loc["C", "p_oe_holm"] < 0.05 and t.loc["C", "oe_ratio"] > 1.3
    assert res["summary"]["oe"]["holm"] <= res["summary"]["oe"]["raw"]
    assert "nhom = C" in res["summary"]["oe"]["significant_after_holm"]


# ---------------------------------------------------------------- MT4: đặc trưng ngược chiều
def test_contrary_explanation_detects_trend_signal():
    """creatinine_first ngược chiều nhưng cả họ đúng chiều và SHAP của first tăng theo mức xấu đi → H1+H2."""
    from trustworthy_ai.explain import contrary_explanations

    rng = np.random.default_rng(6)
    n = 3000
    first = rng.lognormal(0.2, 0.4, n)
    rise = rng.exponential(0.3, n)
    mx = first + rise
    X = pd.DataFrame({"creatinine_first": first, "creatinine_max": mx, "creatinine_min": first * 0.95})
    # mô hình "học" nguy cơ theo max và theo mức tăng: SHAP first âm theo first khi max cố định
    shap = pd.DataFrame({"creatinine_max": 0.9 * (mx - mx.mean()), "creatinine_first": 0.5 * (rise - rise.mean()),
                         "creatinine_min": 0.0 * first}, index=X.index)
    plaus = pd.DataFrame([{"feature": "creatinine_first", "concept": "creatinine", "verdict": "NGƯỢC CHIỀU",
                           "spearman_value_vs_shap": X["creatinine_first"].corr(shap["creatinine_first"], "spearman")}])
    out = contrary_explanations(shap, X, plaus)
    row = out.iloc[0]
    assert row["rho_family_total_vs_worst"] > 0.2 and row["rho_shap_vs_worsening"] > 0.2
    assert row["verdict"] == "H1+H2"


# ---------------------------------------------------------------- MT5: drift do cách ghi dữ liệu
def test_history_window_check_and_category_shift():
    from trustworthy_ai.drift import category_shift, drift_attribution, history_window_check

    rng = np.random.default_rng(7)
    rows = []
    for k, per in enumerate(["2008 - 2010", "2011 - 2013", "2014 - 2016"]):
        m = 800
        rows.append(pd.DataFrame({
            "period": per, "n_prior_hf_adm": rng.poisson(0.3 + 0.6 * k, m),           # cửa sổ không giới hạn: tăng dần
            "n_prior_adm_365d": rng.poisson(0.8, m),                                  # cửa sổ 365 ngày: đứng yên
            "admission_location_group": np.where(rng.random(m) < (0.6 if k < 2 else 0.0), "EMERGENCY ROOM",
                                                 "EMERGENCY_DEPT" if k == 2 else "CLINIC"),
            "age": rng.normal(70, 10, m)}))
    df = pd.concat(rows, ignore_index=True)
    chk = history_window_check(df, df["period"])
    assert "phù hợp giả thuyết" in chk["verdict"]
    ref, cur = df[df.period == "2008 - 2010"].drop(columns="period"), df[df.period == "2014 - 2016"].drop(columns="period")
    cs = category_shift(ref, cur, "admission_location_group")
    assert "EMERGENCY_DEPT" in cs["new_categories"] and "EMERGENCY ROOM" in cs["vanished_categories"]
    att = drift_attribution(ref, cur, n_max=800)
    assert att["full"] > 0.9 and att["without_history_and_coding"] < 0.65   # bỏ 2 nhóm → gần như hết drift


# ---------------------------------------------------------------- MT8: MNAR + top SHAP
def test_mask_mnar_only_hides_bad_values():
    from trustworthy_ai.robustness import UNITS, mask_mnar, units_for_families

    labs = [u for u in UNITS if u.startswith("lab:")]
    lab = labs[0].split(":", 1)[1]
    rng = np.random.default_rng(8)
    X = pd.DataFrame({f"{lab}_first": rng.normal(1, 0.3, 2000), f"{lab}_min": rng.normal(0.9, 0.3, 2000),
                      f"{lab}_max": rng.normal(1.2, 0.3, 2000), f"{lab}_missing": 0})
    Xm = mask_mnar(X, [f"lab:{lab}"], 1.0, np.random.default_rng(0))
    hidden = Xm[f"{lab}_first"].isna()
    assert 0.2 < hidden.mean() < 0.3                         # đúng phần tư xấu
    assert (Xm.loc[hidden, f"{lab}_missing"] == 1).all()
    assert units_for_families(["sinh_hieu", lab, "age"], k=2) == ["vitals", f"lab:{lab}"]


# ---------------------------------------------------------------- MT1: ablation broadcast
def test_maybe_broadcast_can_be_disabled(monkeypatch):
    pytest.importorskip("pyspark")
    from data_spark.common.session import maybe_broadcast

    sentinel = object()
    monkeypatch.setenv("HG_EXPLICIT_BROADCAST", "0")
    assert maybe_broadcast(sentinel) is sentinel


def test_weak_scaling_reads_sampled_inputs(monkeypatch):
    from data_spark import scaling

    calls = {}

    def fake_run(cmd, cwd, env, capture_output, text):
        calls["cmd"], calls["env"] = cmd, env

        class R:
            returncode, stderr = 0, ""
        return R()

    monkeypatch.setattr(scaling.subprocess, "run", fake_run)
    scaling._run_features("local", 2, 0.25, "", "t")
    root, cohort = scaling.weak_root(0.25)
    assert "--root" in calls["cmd"] and root in calls["cmd"] and cohort in calls["cmd"]
    assert "--sample-frac" not in calls["cmd"]
    conf, env = scaling.ABLATIONS["no_broadcast"]
    assert env["HG_EXPLICIT_BROADCAST"] == "0" and "autoBroadcastJoinThreshold=-1" in conf


# ---------------------------------------------------------------- MT7: nhật ký append-only + danh tính người duyệt
def test_audit_actor_and_append_only(monkeypatch, tmp_path):
    from dataclasses import replace

    from sqlalchemy import create_engine, text
    from sqlalchemy.orm import sessionmaker

    from backend.app import auth, db

    assert auth.audit_actor("reviewer:ha", "ai-do-khac") == "ha"
    assert auth.audit_actor("admin", "ha") == "[tự khai] ha"
    monkeypatch.setattr(auth, "settings", replace(auth.settings, admin_token="", reviewer_tokens={"ha": "k-ha"}))
    assert auth.require_admin("k-ha") == "reviewer:ha"
    with pytest.raises(Exception):
        auth.require_admin("sai")

    eng = create_engine(f"sqlite:///{tmp_path / 'a.db'}")
    monkeypatch.setattr(db, "engine", eng)
    db.init_db()
    S = sessionmaker(bind=eng)
    with S() as s:
        pred = db.Prediction(case_id="c", task="p1", model_version="v", features_json={}, probability=0.1,
                             calibrated_probability=0.1, uncertainty_std=0.0, risk_level="LOW", result_json={})
        s.add(pred)
        s.flush()
        rv = db.Review(prediction_id=pred.id, trigger_reasons=[], priority=1)
        s.add(rv)
        s.flush()
        a = db.ReviewAudit(review_id=rv.id, new_status="PENDING", actor="system")
        s.add(a)
        s.commit()
        a.note = "sửa lén"
        with pytest.raises(PermissionError):
            s.commit()
        s.rollback()
    with eng.begin() as conn, pytest.raises(Exception):
        conn.execute(text("DELETE FROM review_audit"))          # SQL viết tay cũng bị trigger chặn
