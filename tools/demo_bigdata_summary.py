"""In bảng tổng hợp cho demo Big Data (chỉ số liệu tổng hợp trong results/, không đọc dữ liệu bệnh nhân).

    python tools/demo_bigdata_summary.py sizes      # quy mô 10 bảng MIMIC-IV: số dòng, Bronze csv.gz, Silver Parquet
    python tools/demo_bigdata_summary.py funnel     # phễu thu gọn labevents + kế hoạch join đã lưu
    python tools/demo_bigdata_summary.py scaling    # một máy (1–8 core) và cụm EMR (1–2 node)
"""
from __future__ import annotations

import csv
import json
import statistics
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BENCH = ROOT / "results" / "benchmark"


def _mb(b: float) -> str:
    return f"{b / 1e9:,.2f} GB" if b >= 1e9 else f"{b / 1e6:,.1f} MB"


def sizes() -> None:
    rows = json.loads((BENCH / "table_sizes.json").read_text(encoding="utf-8"))
    rows.sort(key=lambda r: -r["rows"])
    print(f"{'Bảng':<20}{'Số dòng':>16}{'Bronze csv.gz':>16}{'Silver Parquet':>16}")
    for r in rows:
        print(f"{r['module'] + '.' + r['table']:<20}{r['rows']:>16,}{_mb(r['bronze_gz_bytes']):>16}"
              f"{_mb(r['silver_parquet_bytes']):>16}")
    tot = sum(r["rows"] for r in rows)
    print(f"{'TỔNG':<20}{tot:>16,}{_mb(sum(r['bronze_gz_bytes'] for r in rows)):>16}"
          f"{_mb(sum(r['silver_parquet_bytes'] for r in rows)):>16}")
    pandas = BENCH / "pandas_full_load.json"
    if pandas.exists():
        p = json.loads(pandas.read_text(encoding="utf-8"))
        outcome = p.get("failure") or f"xong, RAM đỉnh {p.get('peak_rss_gb', '?')} GB"
        print(f"\npandas nạp toàn bộ labevents trên cùng máy (32 GB RAM): {outcome} sau {p.get('wall_seconds')} giây.")


def funnel() -> None:
    f = json.loads((BENCH / "funnel.json").read_text(encoding="utf-8"))
    first = None
    for name, n in f["steps"].items():
        first = first or n
        print(f"  {name:<48}{n:>14,}  ({100 * n / first:5.1f}%)")
    for mode, p in f.get("plans", {}).items():
        kind = "BroadcastHashJoin" if p.get("BroadcastHashJoin") else "SortMergeJoin"
        print(f"  Kế hoạch join ({mode}): {kind}, {p.get('exchanges')} Exchange (shuffle) — {p.get('file')}")


def _median_table(path: Path, title: str) -> None:
    if not path.exists():
        print(f"  (chưa có {path.relative_to(ROOT)})")
        return
    by = defaultdict(list)
    with path.open(encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            if r["mode"] == "strong" and r["ok"] == "True":
                by[(int(r["cores"]), r["label"])].append(float(r["seconds"]))
    if not by:
        print("  (không có lần đo hợp lệ)")
        return
    keys = sorted(by)
    t1 = statistics.median(by[keys[0]])
    base = keys[0][0]
    print(f"  {title}")
    print(f"  {'Cấu hình':<22}{'Số lần':>8}{'Trung vị':>12}{'Speedup':>10}{'Hiệu suất':>11}")
    for k in keys:
        t = statistics.median(by[k])
        s = t1 / t
        print(f"  {k[1]:<22}{len(by[k]):>8}{t:>11.1f}s{s:>9.2f}x{100 * s / (k[0] / base):>10.0f}%")


def scaling() -> None:
    _median_table(BENCH / "scaling.csv", "Một máy EC2 m5.2xlarge, Spark local[n]:")
    print()
    _median_table(BENCH / "emr_scaling.csv", "Cụm Amazon EMR (YARN), mỗi node một executor:")
    env = BENCH / "emr_env.txt"
    if env.exists():
        print("  Môi trường EMR: " + " | ".join(x.strip() for x in env.read_text(encoding="utf-8").splitlines() if x.strip()))


if __name__ == "__main__":
    {"sizes": sizes, "funnel": funnel, "scaling": scaling}[sys.argv[1] if len(sys.argv) > 1 else "sizes"]()
