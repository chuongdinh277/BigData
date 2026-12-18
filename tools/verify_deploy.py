"""Kiểm chứng ứng dụng đang phục vụ ĐÚNG gói mô hình thật (không phải gói demo) và ghi lại bằng chứng.

Chạy trên EC2 sau `make up` (MODEL_SOURCE=s3), hoặc từ máy khác trỏ vào IP của EC2:

    python tools/verify_deploy.py                                  # http://localhost:8080
    python tools/verify_deploy.py --url http://<ip-ec2>:8080 --admin-token "$ADMIN_TOKEN"

Kiểm tra:
  1. /health: đủ P1/P2/P3, không gói nào là demo, MODEL_SOURCE=s3.
  2. /tasks: phiên bản mô hình và ngưỡng HIGH khớp results/trust/<task>/results.json
     (tức đúng gói sinh ra ở lượt D, khi mở tập test một lần).
  3. Mỗi bài: dự đoán một ca demo → có xác suất đã hiệu chuẩn, mức nguy cơ, giải thích SHAP.
  4. /drift: kiểm tra drift một lô nhỏ.
  5. /reviews (cần khoá quản trị): hàng đợi đọc được.

Không gửi dữ liệu bệnh nhân thật: chỉ dùng ca demo do chính API cung cấp (/cases).
Ghi bằng chứng vào results/deploy_check/<thời điểm>/ (evidence.json + summary.md, chỉ số liệu tổng hợp
nên commit được làm bằng chứng). Mã thoát 1 nếu có mục FAIL.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
TASKS = ("p1", "p2", "p3")


def call(base: str, path: str, body=None, token: str | None = None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["X-Admin-Token"] = token
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(base.rstrip("/") + "/api/v1" + path, data=data, headers=headers,
                                 method="POST" if body is not None else "GET")
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.status, json.loads(r.read() or b"null")
    except urllib.error.HTTPError as e:
        return e.code, {"error": e.read().decode(errors="replace")[:300]}
    except OSError as e:
        return 0, {"error": str(e)}


def expected(task: str) -> dict:
    p = REPO_ROOT / "results/trust" / task / "results.json"
    if not p.exists():
        return {}
    d = json.loads(p.read_text(encoding="utf-8"))
    return {"model_version": d.get("model_version"),
            "medium_high": (d.get("thresholds") or {}).get("medium_high"),
            "real_data": d.get("real_data")}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--url", default="http://localhost:8080")
    ap.add_argument("--admin-token", default=os.getenv("ADMIN_TOKEN"))
    ap.add_argument("--out", default=str(REPO_ROOT / "results/deploy_check"))
    ap.add_argument("--allow-demo", action="store_true", help="chỉ để thử script trên máy cá nhân với gói demo")
    a = ap.parse_args(argv)

    checks: list[dict] = []
    evidence: dict = {"url": a.url, "at": datetime.now(timezone.utc).isoformat(timespec="seconds")}

    def check(name: str, ok: bool, detail: str = "") -> None:
        checks.append({"check": name, "ok": bool(ok), "detail": detail})
        print(f"[{'PASS' if ok else 'FAIL'}] {name}" + (f" — {detail}" if detail else ""))

    st, health = call(a.url, "/health")
    evidence["health"] = health
    check("API trả lời /health", st == 200 and (health or {}).get("status") == "ok", f"HTTP {st}")
    if st != 200:
        return finish(a, checks, evidence)
    loaded = health.get("models_loaded", {})
    check("Đủ 3 bài toán đã nạp", set(TASKS) <= set(loaded), ", ".join(f"{t}={v}" for t, v in loaded.items()))
    demo = health.get("demo_models", [])
    check("Không gói nào là gói DEMO", a.allow_demo or not demo, f"demo: {demo or 'không'}")
    src = health.get("model_source")
    check("Nạp gói từ S3 (MODEL_SOURCE=s3)", a.allow_demo or src == "s3", f"model_source={src}")

    st, tasks = call(a.url, "/tasks")
    tasks = {t["task"]: t for t in (tasks if st == 200 else [])}
    evidence["tasks"] = tasks
    for t in TASKS:
        info, exp = tasks.get(t) or {}, expected(t)
        ver, thr = info.get("model_version"), (info.get("thresholds") or {}).get("medium_high")
        if exp.get("model_version") and not a.allow_demo:
            check(f"{t.upper()}: đúng gói của lượt D", ver == exp["model_version"],
                  f"đang chạy {ver} · results/ ghi {exp['model_version']}")
            if exp.get("medium_high") is not None and thr is not None:
                check(f"{t.upper()}: ngưỡng HIGH khớp results/", abs(thr - exp["medium_high"]) < 1e-9,
                      f"{thr:.4f} so với {exp['medium_high']:.4f}")

        st, cases = call(a.url, f"/cases/{t}")
        if st != 200 or not cases:
            check(f"{t.upper()}: có ca demo để thử", False, f"HTTP {st}")
            continue
        case = cases[0]
        st, pred = call(a.url, f"/predict/{t}", {"case_id": case.get("case_id"), "features": case.get("features", case)})
        ok = st == 200 and pred.get("calibrated_probability") is not None and pred.get("risk_level") \
            and (pred.get("explanation") or {}).get("top_features")
        check(f"{t.upper()}: dự đoán đủ thẻ tin cậy", ok,
              f"HTTP {st} · p={pred.get('calibrated_probability')} · {pred.get('risk_level')} · {pred.get('model_version')}"
              if st == 200 else f"HTTP {st} {pred}")
        evidence.setdefault("predictions", {})[t] = {k: pred.get(k) for k in
                                                      ("model_version", "calibrated_probability", "risk_level",
                                                       "threshold", "review")} if st == 200 else pred

        rows = [c.get("features", c) for c in cases] * 10
        st, drift = call(a.url, f"/drift/{t}", {"records": rows})
        check(f"{t.upper()}: kiểm tra drift lô mới", st == 200 and "features" in (drift or {}), f"HTTP {st}")

    st, reviews = call(a.url, "/reviews?limit=5", token=a.admin_token)
    check("Hàng đợi review đọc được (khoá quản trị)", st == 200,
          f"HTTP {st}" + ("" if a.admin_token else " · chưa truyền --admin-token"))
    return finish(a, checks, evidence)


def finish(a, checks: list[dict], evidence: dict) -> int:
    ok = all(c["ok"] for c in checks)
    out = Path(a.out) / datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    out.mkdir(parents=True, exist_ok=True)
    evidence["checks"], evidence["status"] = checks, "PASSED" if ok else "FAILED"
    (out / "evidence.json").write_text(json.dumps(evidence, ensure_ascii=False, indent=2), encoding="utf-8")
    lines = [f"# Kiểm chứng triển khai HeartGuard AI — {evidence['status']}", "",
             f"URL: `{evidence['url']}` · thời điểm (UTC): {evidence['at']}", "",
             "| Kiểm tra | Kết quả | Chi tiết |", "|---|---|---|"]
    lines += [f"| {c['check']} | {'✅' if c['ok'] else '❌'} | {c['detail']} |" for c in checks]
    lines += ["", "Bằng chứng đầy đủ: `evidence.json` cùng thư mục. Chỉ dùng ca demo, không có dữ liệu bệnh nhân thật.", ""]
    (out / "summary.md").write_text("\n".join(lines), encoding="utf-8")
    print(f"\n[{evidence['status']}] bằng chứng → {out}")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
