"""Kiểm thử API: hợp đồng response, mã lỗi, vòng đời review + nhật ký, drift theo lô, kết cục + giám sát.

Dùng gói mô hình DEMO huấn luyện trên dữ liệu giả (tạo trong fixture) và SQLite tạm thời.
"""
from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]


@pytest.fixture(scope="module")
def client(tmp_path_factory):
    tmp = tmp_path_factory.mktemp("api")
    env = {**os.environ, "HG_TASK": "p1", "PYTHONUTF8": "1"}
    gold, split = tmp / "gold.csv", tmp / "split.json"
    run = lambda *a: subprocess.run([sys.executable, *a], cwd=ROOT, env=env, check=True,  # noqa: E731
                                    stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    run("tools/make_synthetic_gold.py", "--task", "p1", "--rows", "2500", "--out", str(gold))
    run("-m", "ml.common.split", "--gold", str(gold), "--out", str(split))
    run("-m", "ml.trust.run", "--gold", str(gold), "--split", str(split), "--synthetic", "--quick", "--open-test",
        "--skip-extra", "--candidates", "LogisticRegression", "--out", str(tmp / "run"), "--docs-dir", str(tmp / "results" / "p1"))
    # gói được ghi vào artifacts/models/p1/synthetic-...; trỏ MODEL_DIR tới đó
    os.environ.update({"RATE_LIMIT_PER_MIN": "0", "DATABASE_URL": f"sqlite:///{tmp / 'api.db'}", "MODEL_DIR": str(ROOT / "artifacts" / "models"),
                       "RESULTS_DIR": str(tmp / "results"), "TASKS": "p1", "MODEL_SOURCE": "local"})
    for mod in [m for m in sys.modules if m.startswith("backend")]:
        del sys.modules[mod]
    from fastapi.testclient import TestClient

    from backend.app.main import app
    with TestClient(app) as c:
        yield c


def _case(client):
    return client.get("/api/v1/cases/p1").json()


def test_health_and_tasks(client):
    h = client.get("/api/v1/health").json()
    assert h["status"] == "ok" and "p1" in h["models_loaded"]
    t = {x["task"]: x for x in client.get("/api/v1/tasks").json()}
    assert t["p1"]["enabled"] and not t["p2"]["enabled"]
    # Gói của test là gói demo (dữ liệu giả) → API phải báo rõ để giao diện gắn nhãn DEMO
    assert t["p1"]["demo"] is True and t["p2"]["demo"] is False
    assert h["demo_models"] == ["p1"]


def test_is_demo_version():
    from backend.app.registry import is_demo_version
    assert is_demo_version("synthetic-p1-logisticregression-20261206-f1b9339")
    assert not is_demo_version("p1-xgboost-20261203-1e0cc7c")
    assert not is_demo_version(None) and not is_demo_version("")


def test_schema_has_labels(client):
    s = client.get("/api/v1/schema/p1").json()
    f = {x["name"]: x for x in s["fields"]}
    assert f["bun_max"]["label"].startswith("BUN") and f["bun_max"]["unit"] == "mg/dL"


def test_predict_contract_and_review_flow(client):
    case = next(c for c in _case(client) if c["case_id"].endswith("high"))
    r = client.post("/api/v1/predict/p1", json={"case_id": case["case_id"], "features": case["features"]})
    assert r.status_code == 200, r.text
    body = r.json()
    for k in ("task", "model_version", "prediction_time", "probability", "calibrated_probability", "risk_level",
              "review", "input_quality", "explanation", "disclaimer"):
        assert k in body
    assert body["disclaimer"] == "Research prototype – not for clinical use"
    assert all("label" in f for f in body["explanation"]["top_features"])

    # ca thiếu dữ liệu phải vào hàng đợi vì độ tin cậy thấp
    sparse = next(c for c in _case(client) if c["case_id"].endswith("sparse"))
    r = client.post("/api/v1/predict/p1", json={"case_id": sparse["case_id"], "features": sparse["features"]}).json()
    assert r["review"]["flag"] and r["review"]["review_id"]
    rid = r["review"]["review_id"]

    # vòng đời: không nhảy cóc, phải có quyết định khi đóng, mỗi bước có nhật ký
    assert client.patch(f"/api/v1/reviews/{rid}", json={"status": "REVIEWED", "reviewer": "ha"}).status_code == 409
    assert client.patch(f"/api/v1/reviews/{rid}", json={"status": "IN_REVIEW", "reviewer": "ha"}).status_code == 200
    assert client.patch(f"/api/v1/reviews/{rid}", json={"status": "REVIEWED", "reviewer": "ha"}).status_code == 422
    done = client.patch(f"/api/v1/reviews/{rid}", json={"status": "REVIEWED", "reviewer": "ha", "decision": "AGREE",
                                                         "note": "Đồng ý"}).json()
    assert [e["new_status"] for e in done["audit"]] == ["PENDING", "IN_REVIEW", "REVIEWED"]
    assert client.patch(f"/api/v1/reviews/{rid}", json={"status": "IN_REVIEW", "reviewer": "ha"}).status_code == 409


def test_errors(client):
    assert client.post("/api/v1/predict/p1", json={"case_id": "x", "features": {"khong_co": 1}}).status_code == 422
    assert client.post("/api/v1/predict/p9", json={"case_id": "x", "features": {}}).status_code == 422
    assert client.post("/api/v1/predict/p2", json={"case_id": "x", "features": {}}).status_code in (404, 503)
    assert client.get("/api/v1/reviews/999999").status_code == 404


def test_history_reports_and_drift(client):
    assert len(client.get("/api/v1/predictions?task=p1").json()) >= 2
    rep = client.get("/api/v1/reports/p1/drift").json()
    assert rep["drift"]["periods"]
    cases = [c["features"] for c in _case(client)] * 10
    d = client.post("/api/v1/drift/p1", json={"records": cases}).json()
    assert "status" in d and d["features"]


def test_admin_portal_requires_token_when_set(client, monkeypatch):
    from dataclasses import replace

    from backend.app import auth
    assert client.get("/api/v1/admin/whoami").json()["auth_enabled"] is False   # dev: không khoá
    monkeypatch.setattr(auth, "settings", replace(auth.settings, admin_token="khoa-test"))
    for path in ("/api/v1/admin/system", "/api/v1/admin/audit", "/api/v1/reviews", "/api/v1/reviews/stats",
                 "/api/v1/monitoring/p1"):
        assert client.get(path).status_code == 401
        assert client.get(path, headers={"X-Admin-Token": "sai"}).status_code == 401
        assert client.get(path, headers={"X-Admin-Token": "khoa-test"}).status_code == 200
    assert client.get("/api/v1/tasks").status_code == 200        # cổng người dùng vẫn mở
    assert client.get("/api/v1/admin/models", headers={"X-Admin-Token": "khoa-test"}).status_code == 200
    assert client.get("/api/v1/admin/data", headers={"X-Admin-Token": "khoa-test"}).status_code == 200
    # Xem lại một dự đoán: cổng người dùng thấy kết quả nhưng KHÔNG thấy toàn bộ đầu vào ca bệnh
    pid = client.get("/api/v1/predictions?limit=1").json()[0]["id"]
    pub = client.get(f"/api/v1/predictions/{pid}").json()
    assert pub["features"] is None and pub["result"]["risk_level"]
    assert client.get(f"/api/v1/predictions/{pid}", headers={"X-Admin-Token": "khoa-test"}).json()["features"]


def test_outcomes_csv_import_and_recommendation(client):
    case = _case(client)[0]["features"]
    for k in range(40):
        client.post("/api/v1/predict/p1", json={"case_id": f"oc-{k}", "features": case, "options": {"explain": False}})
    rows = "\n".join(f"oc-{k},{'có' if k % 3 == 0 else 0}" for k in range(40))
    csv = f"case_id,label\n{rows}\noc-khong-co,1\noc-1,abc\n"
    r = client.post("/api/v1/outcomes/p1/csv", content=csv.encode(), headers={"Content-Type": "text/csv"})
    assert r.status_code == 200, r.text
    b = r.json()
    assert b["matched_by"] == "case_id" and b["created"] + b["updated"] == 40
    assert b["not_found"] == ["oc-khong-co"] and b["n_invalid"] == 1
    bad = client.post("/api/v1/outcomes/p1/csv", content=b"x,y\n1,2\n", headers={"Content-Type": "text/csv"})
    assert bad.status_code == 422
    rec = client.get("/api/v1/monitoring/p1?size=30").json()["recommendation"]
    assert rec["action"] in ("none", "monitor", "collect_outcomes", "recalibrate", "retrain") and rec["text"]


def test_recommend_rules():
    from backend.app.monitoring import recommend
    base = {"roc_auc": 0.85}
    win = lambda st, auc: {"windows": [{"model": {"status": st, "roc_auc": auc}}],  # noqa: E731
                           "current": {"data_status": "ỔN ĐỊNH", "model_status": st}}
    assert recommend(win("CẢNH BÁO", 0.70), base)["action"] == "retrain"           # AUC giảm 0,15
    assert recommend(win("CẢNH BÁO", 0.84), base)["action"] == "recalibrate"       # chỉ hiệu chuẩn lệch
    assert recommend({"windows": [], "current": {"data_status": "CẢNH BÁO", "model_status": "CHƯA ĐỦ NHÃN"}},
                     base)["action"] == "collect_outcomes"                          # drift dữ liệu ≠ huấn luyện lại
    assert recommend({"windows": [], "current": {"data_status": "ỔN ĐỊNH", "model_status": "ỔN ĐỊNH"}},
                     base)["action"] == "none"


def test_extract_pdf_fills_form_without_storing(client):
    from tools.make_demo_pdf import DEMO_LINES, make_pdf
    n_before = len(client.get("/api/v1/predictions?limit=500").json())
    r = client.post("/api/v1/extract/p1", content=make_pdf(DEMO_LINES), headers={"Content-Type": "application/pdf"})
    assert r.status_code == 200, r.text
    body = r.json()
    schema = {f["name"] for f in client.get("/api/v1/schema/p1").json()["fields"]}
    assert body["n_fields"] > 30 and set(body["fields"]) <= schema
    assert len(client.get("/api/v1/predictions?limit=500").json()) == n_before      # đọc PDF không tạo dự đoán
    # giá trị đọc được dùng thẳng cho /predict
    p = client.post("/api/v1/predict/p1", json={"case_id": "pdf-demo", "features": body["fields"]})
    assert p.status_code == 200, p.text
    assert client.post("/api/v1/extract/p1", content=b"abc", headers={"Content-Type": "application/pdf"}).status_code == 422
    assert client.post("/api/v1/extract/p1").status_code == 422


def test_worklist_ranks_batch_and_queues_only_within_capacity(client):
    import io

    import pandas as pd
    tpl = client.get("/api/v1/worklist/p1/template")
    assert tpl.status_code == 200 and "case_id" in tpl.text.splitlines()[0]
    df = pd.read_csv(io.StringIO(tpl.text.lstrip("﻿")))
    big = pd.concat([df] * 10, ignore_index=True)
    big["case_id"] = [f"wl-{i}" for i in range(len(big))]
    big["ho_ten"] = "khong-luu"                                   # cột ngoài lược đồ: bỏ qua, không lưu
    csv = big.to_csv(index=False, sep=";")                        # Excel tiếng Việt hay dùng dấu ;
    n_rev = client.get("/api/v1/reviews/stats").json()["by_status"].get("PENDING", 0)
    r = client.post("/api/v1/worklist/p1?capacity=0.1", content=csv.encode(), headers={"Content-Type": "text/csv"})
    assert r.status_code == 200, r.text
    w = r.json()
    assert w["n"] == 40 and w["k"] == 4 and w["ignored_columns"] == ["ho_ten"]
    rows = w["rows"]
    assert [x["rank"] for x in rows] == list(range(1, 41)) and sum(x["in_capacity"] for x in rows) == 4
    # thứ tự = hàng đợi theo năng lực của V2: ca có cờ theo ưu tiên 1→3, rồi xác suất giảm dần; ca không cờ sau cùng
    key = [((x["priority"] or 9), -x["calibrated_probability"]) for x in rows]
    assert key == sorted(key)
    assert all(x["top_features"] for x in rows if x["in_capacity"])
    assert client.get("/api/v1/reviews/stats").json()["by_status"]["PENDING"] - n_rev == sum(
        1 for x in rows if x["review_id"])
    assert all(x["review_id"] is None for x in rows if not x["in_capacity"])
    detail = client.get(f"/api/v1/predictions/{rows[0]['prediction_id']}").json()
    assert "ho_ten" not in (detail["features"] or {})
    # không lưu: không tạo dự đoán
    n_pred = len(client.get("/api/v1/predictions?limit=500").json())
    client.post("/api/v1/worklist/p1?save=false", content=csv.encode(), headers={"Content-Type": "text/csv"})
    assert len(client.get("/api/v1/predictions?limit=500").json()) == n_pred
    bad = client.post("/api/v1/worklist/p1", content=b"a,b\n1,2\n", headers={"Content-Type": "text/csv"})
    assert bad.status_code == 422


def test_demo_cases_are_rounded(client):
    for c in _case(client):
        for k, v in c["features"].items():
            assert not isinstance(v, float) or v == round(v, 3), (c["case_id"], k, v)


def test_outcomes_and_monitoring(client):
    ids = []
    for k, c in enumerate(_case(client) * 12):
        r = client.post("/api/v1/predict/p1", json={"case_id": f"mon-{k}", "features": c["features"],
                                                     "options": {"explain": False}})
        ids.append(r.json()["prediction_id"])
    # một ca: ghi rồi sửa → vẫn một bản ghi; ca không tồn tại → 404; nhãn ngoài 0/1 → 422
    assert client.put(f"/api/v1/predictions/{ids[0]}/outcome", json={"label": 1, "recorded_by": "ha"}).json()["created"]
    assert not client.put(f"/api/v1/predictions/{ids[0]}/outcome", json={"label": 0, "recorded_by": "ha"}).json()["created"]
    assert client.put("/api/v1/predictions/999999/outcome", json={"label": 1, "recorded_by": "ha"}).status_code == 404
    assert client.put(f"/api/v1/predictions/{ids[0]}/outcome", json={"label": 2, "recorded_by": "ha"}).status_code == 422
    assert client.get(f"/api/v1/predictions/{ids[0]}").json()["outcome"]["label"] == 0
    # theo lô: mọi ca trừ lô cuối có nhãn (nhãn đến muộn)
    items = [{"prediction_id": i, "label": int(k % 4 == 0)} for k, i in enumerate(ids[:-10])]
    r = client.post("/api/v1/outcomes", json={"recorded_by": "ha", "items": items + [{"prediction_id": 999999, "label": 1}]})
    assert r.json()["created"] == len(items) - 1 and r.json()["updated"] == 1 and r.json()["not_found"] == [999999]
    hist = {p["id"]: p for p in client.get("/api/v1/predictions?task=p1&limit=500").json()}
    assert hist[ids[-1]]["outcome"] is None and hist[ids[1]]["outcome"] in (0, 1)

    m = client.get("/api/v1/monitoring/p1?size=30").json()
    assert m["n_predictions"] >= len(ids) and m["n_labeled"] >= len(items)
    assert m["baseline"] and m["baseline"]["roc_auc"] is not None
    w = m["windows"][-1]
    for k in ("window", "n", "data", "model", "status", "label_coverage"):
        assert k in w
    assert w["data"]["status"] in ("ỔN ĐỊNH", "THEO DÕI", "CẢNH BÁO", "CHƯA ĐỦ MẪU")
    assert m["status"] in ("ỔN ĐỊNH", "THEO DÕI", "CẢNH BÁO", "CHƯA ĐỦ MẪU", "CHƯA ĐỦ NHÃN")
    assert client.get("/api/v1/monitoring/p1?mode=day").status_code == 200
    assert client.get("/api/v1/monitoring/p1?size=5").status_code == 422


def test_rate_limit_blocks_burst_of_writes():
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    from backend.app.ratelimit import RateLimit
    app = FastAPI()
    app.add_middleware(RateLimit, per_min=3)
    app.post("/w")(lambda: {"ok": True})
    app.get("/r")(lambda: {"ok": True})
    c = TestClient(app)
    hdr = lambda ip: {"X-Forwarded-For": f"1.2.3.4, {ip}"}  # noqa: E731  (phần tử cuối do nginx thêm)
    assert [c.post("/w", headers=hdr("9.9.9.9")).status_code for _ in range(4)] == [200, 200, 200, 429]
    assert c.post("/w", headers=hdr("8.8.8.8")).status_code == 200   # IP khác không bị ảnh hưởng
    assert c.get("/r", headers=hdr("9.9.9.9")).status_code == 200    # đọc không bị giới hạn
    assert "Retry-After" in c.post("/w", headers=hdr("9.9.9.9")).headers
