"""Mô phỏng vận hành sau triển khai để THẤY drift dữ liệu và drift mô hình trên trang Giám sát drift.

Gửi các lô ca GIẢ (tools/make_synthetic_gold.py, cùng phân phối với gói mô hình demo) qua chính API
dự đoán, rồi ghi kết cục "thật" cho các lô cũ, như khi nhãn đến muộn:

  - Lô 1 .. drift_start-1: ổn định (cùng phân phối tham chiếu) → mong đợi ỔN ĐỊNH.
  - Từ lô drift_start: lệch dần
      * drift dữ liệu: creatinine tăng (đổi đơn vị/máy xét nghiệm), NT-proBNP mất dần (ngừng đo), tuổi tăng;
      * drift mô hình (concept drift): tỷ lệ tử vong thật tăng mà đặc trưng không giải thích được
        → O/E > 1, hiệu chuẩn hỏng.
  - `--label-delay` lô cuối chưa có nhãn: chỉ đo được drift dữ liệu (cảnh báo sớm), đúng thực tế.

    python tools/simulate_monitoring.py                         # API http://127.0.0.1:8000, P1
    python tools/simulate_monitoring.py --url http://<ip>:8080 --task p2 --admin-token "$ADMIN_TOKEN"

Mỗi dự đoán đi qua luồng thật nên ca bị gắn cờ cũng vào hàng đợi review. Nên chạy trên CSDL demo.
Từ chối chạy khi gói đang phục vụ là gói THẬT (tránh làm bẩn CSDL vận hành), trừ khi thêm --force.
Không có dữ liệu bệnh nhân thật nào ở đây.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from verify_deploy import call  # noqa: E402

REPO_ROOT = Path(__file__).resolve().parents[1]


def synthetic(task: str, rows: int, seed: int) -> tuple[pd.DataFrame, str]:
    contract = json.loads((REPO_ROOT / "contracts" / f"gold_schema_{task}.json").read_text(encoding="utf-8"))
    with tempfile.TemporaryDirectory() as d:
        out = Path(d) / "gold.csv"
        subprocess.run([sys.executable, str(REPO_ROOT / "tools" / "make_synthetic_gold.py"), "--task", task,
                        "--rows", str(rows), "--seed", str(seed), "--out", str(out)],
                       check=True, stdout=subprocess.DEVNULL)
        return pd.read_csv(out), contract["label"]


def shift(df: pd.DataFrame, label: str, s: float, rng: np.random.Generator) -> pd.DataFrame:
    """s = 0 (không lệch) .. 1 (lệch mạnh nhất)."""
    if s <= 0:
        return df
    df = df.copy()
    for c in [c for c in df if c.startswith("creatinine_") and not c.endswith("_missing")]:
        df[c] = df[c] * (1 + 0.8 * s)
    drop = rng.random(len(df)) < 0.9 * s
    for c in [c for c in df if c.startswith("ntprobnp_")]:
        df.loc[drop, c] = 1 if c.endswith("_missing") else np.nan
    if "age" in df:
        df["age"] = (df["age"] + 6 * s).clip(18, 91)
    flip = (df[label] == 0) & (rng.random(len(df)) < 0.12 * s)    # concept drift: thêm biến cố không giải thích được
    df.loc[flip, label] = 1
    return df


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--url", default="http://127.0.0.1:8000")
    ap.add_argument("--task", choices=["p1", "p2", "p3"], default="p1")
    ap.add_argument("--batches", type=int, default=6)
    ap.add_argument("--size", type=int, default=200, help="số dự đoán mỗi lô (cũng là cỡ cửa sổ giám sát)")
    ap.add_argument("--drift-start", type=int, default=4, help="lô bắt đầu lệch (đếm từ 1)")
    ap.add_argument("--label-delay", type=int, default=1, help="số lô cuối chưa có nhãn")
    ap.add_argument("--seed", type=int, default=11)
    ap.add_argument("--admin-token", default=None)
    ap.add_argument("--force", action="store_true", help="cho phép chạy cả khi gói đang phục vụ là gói thật")
    a = ap.parse_args()

    st, health = call(a.url, "/health")
    if st != 200:
        print(f"Không gọi được API {a.url}: {health}", flush=True)
        return 1
    if a.task not in health.get("models_loaded", {}):
        print(f"API chưa nạp mô hình {a.task}", flush=True)
        return 1
    if a.task not in health.get("demo_models", []) and not a.force:
        print(f"Gói {a.task} đang phục vụ là gói THẬT: không mô phỏng để tránh làm bẩn CSDL vận hành (--force để bỏ qua)", flush=True)
        return 1
    st, schema = call(a.url, f"/schema/{a.task}")
    feats = [f["name"] for f in schema["fields"]]

    rng = np.random.default_rng(a.seed)
    df, label = synthetic(a.task, a.batches * a.size, a.seed)
    span = max(a.batches - a.drift_start + 1, 1)
    labelled: list[dict] = []
    print(f"Mô phỏng {a.batches} lô × {a.size} ca cho {a.task.upper()} (lệch từ lô {a.drift_start})", flush=True)
    for b in range(a.batches):
        s = max(0, b + 1 - a.drift_start + 1) / span
        part = shift(df.iloc[b * a.size:(b + 1) * a.size].reset_index(drop=True), label, s, rng)
        ids = []
        for i, row in part.iterrows():
            f = {k: (None if pd.isna(row[k]) else (row[k].item() if hasattr(row[k], "item") else row[k]))
                 for k in feats if k in row}
            st, r = call(a.url, f"/predict/{a.task}", {"case_id": f"sim-{a.task}-b{b + 1}-{i}", "features": f,
                                                         "options": {"explain": False}})
            if st != 200:
                print(f"  lỗi dự đoán: {st} {r}", flush=True)
                return 1
            ids.append(r["prediction_id"])
        if b < a.batches - a.label_delay:
            labelled += [{"prediction_id": pid, "label": int(y)} for pid, y in zip(ids, part[label])]
        print(f"  lô {b + 1}: mức lệch {s:.2f}, tỷ lệ biến cố thật {part[label].mean():.1%}, "
              f"{'có nhãn' if b < a.batches - a.label_delay else 'CHƯA có nhãn'}")

    for k in range(0, len(labelled), 5000):
        st, r = call(a.url, "/outcomes", {"recorded_by": "simulate_monitoring", "items": labelled[k:k + 5000]},
                     token=a.admin_token)
        if st != 200:
            print(f"Ghi kết cục lỗi: {st} {r}", flush=True)
            return 1
    st, rep = call(a.url, f"/monitoring/{a.task}?size={a.size}", token=a.admin_token)
    if st != 200:
        print(f"Đọc giám sát lỗi: {st} {rep}", flush=True)
        return 1
    print(f"\n{'Cửa sổ':<8} {'n':>4} {'nhãn':>5}  {'Drift dữ liệu':<14} {'PSI điểm':>8}  {'Drift mô hình':<14} {'O/E':>5}", flush=True)
    for w in rep["windows"]:
        d, m = w["data"], w["model"]
        oe = f"{m['oe_ratio']:.2f}" if m.get("oe_ratio") is not None else "–"
        sp = f"{d['score_psi']:.3f}" if d.get("score_psi") is not None else "–"
        print(f"{w['window']:<8} {w['n']:>4} {w['n_labeled']:>5}  {d['status']:<14} {sp:>8}  {m['status']:<14} {oe:>5}", flush=True)
    print(f"\nTrạng thái hiện tại: {rep['status']}", flush=True)
    for al in rep.get("alerts", []):
        print(f"  - {al}", flush=True)
    print("\nXem trên web: Cổng quản trị → Giám sát drift", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
