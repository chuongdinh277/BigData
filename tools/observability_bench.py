"""Benchmark module quan sát dữ liệu (observability/) trên dữ liệu GIẢ — không đụng MIMIC-IV.

    python tools/observability_bench.py incidents --seeds 10      # gài 17 kịch bản sự cố × seed → MTTD, MTTDiag, top-k
    python tools/observability_bench.py scale-pandas               # thời gian profile/kiểm tra/chẩn đoán theo cỡ lô
    python tools/observability_bench.py scale-spark --tmp <thư mục tạm> --cores 1 2 4 --millions 0.2 1 2 4
    python tools/observability_bench.py figures                    # vẽ hình từ results/observability/*.json

Kết quả ghi vào results/observability/. Các phép đo thời gian là thời gian thật trên máy chạy lệnh (ghi kèm cấu hình máy).
"""
from __future__ import annotations

import argparse
import json
import os
import platform
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
OUT = ROOT / "results/observability"

from observability.contract import Contract  # noqa: E402
from observability.diagnose import diagnose, impact, remediate  # noqa: E402
from observability.monitor import Monitor, load_slos  # noqa: E402
from observability.profile import fit_edges, profile_pandas  # noqa: E402
from observability.simulate import SCENARIOS, ScoreModel, build_reference, clean_batch, run_all  # noqa: E402

METHODS = {"B0_gates": "B0: cổng chất lượng hiện có", "B1_gates_psi025": "B1: B0 + PSI > 0,25 mỗi lô",
           "ours_no_window": "Đề xuất, không cửa sổ trượt", "ours": "Đề xuất (đầy đủ)"}


def machine() -> dict:
    try:
        import psutil
        ram = round(psutil.virtual_memory().total / 2 ** 30, 1)
    except Exception:
        ram = None
    return {"platform": platform.platform(), "python": platform.python_version(), "cpu_count": os.cpu_count(),
            "ram_gb": ram, "processor": platform.processor()}


def write(name: str, obj) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / name).write_text(json.dumps(obj, ensure_ascii=False, indent=2, default=str) + "\n", encoding="utf-8")
    print(f"→ {(OUT / name).relative_to(ROOT)}")


# ------------------------------------------------------------------ 1) sự cố gài sẵn
def cmd_incidents(a) -> None:
    t0 = time.perf_counter()
    res = run_all(seeds=range(a.seeds), rows=a.rows)
    log = res["incidents"]
    det = res["detections"]
    inc = pd.DataFrame([i.to_dict() for i in log.items])
    sc_meta = {s.name: {"label": s.label, "pillar": s.pillar, "true_cause": s.true_cause} for s in SCENARIOS}

    per = []
    for name, g in inc.groupby("scenario", sort=False):
        d = g[g["ttd_min"].notna()]
        row = {"scenario": name, **sc_meta[name], "n": len(g), "detected": float(g["ttd_min"].notna().mean()),
               "mttd_min": float(d["ttd_min"].mean()) if len(d) else None,
               "mttdiag_s": float((d["ttdiag_min"] * 60).mean()) if len(d) else None,
               "top1": float(d["correct_top1"].mean()) if len(d) else None,
               "top3": float(d["correct_top3"].mean()) if len(d) else None}
        imps = [x for x in d["impact"] if x]
        if imps:
            row["severity"] = pd.Series([x["severity"] for x in imps]).mode()[0]
            row["block_publish"] = float(np.mean([x["block_publish"] for x in imps]))
            row["est_rows_share"] = float(np.mean([x["rows_share"] for x in imps]))
            if any("true_alert_flip_share" in x for x in imps):
                row["true_alert_flip_share"] = float(np.mean([x.get("true_alert_flip_share", 0) for x in imps]))
                row["est_alert_rate_change"] = float(np.mean([x["score_shift"]["alert_rate"] - x["score_shift"]["ref_alert_rate"]
                                                               for x in imps if x.get("score_shift")]))
        row["remediation"] = d["remediation"].iloc[0] if len(d) else []
        for m in METHODS:
            dm = det[(det["scenario"] == name) & (det["method"] == m)]
            row[f"{m}_detected"] = float(dm["detected"].mean())
            row[f"{m}_mttd_min"] = float(dm.loc[dm["detected"], "ttd_min"].mean()) if dm["detected"].any() else None
        per.append(row)

    clean = pd.DataFrame(res["clean_flags"])
    fp = {m: float(clean[m].mean()) for m in METHODS}
    d_all = inc[inc["ttd_min"].notna()]
    overall = {
        "n_incidents": len(inc), "n_scenarios": len(SCENARIOS), "seeds": a.seeds, "rows_per_batch": a.rows,
        "detected": float(inc["ttd_min"].notna().mean()),
        "mttd_min": float(d_all["ttd_min"].mean()), "median_ttd_min": float(d_all["ttd_min"].median()),
        "mttd_min_batch_scenarios": float(d_all.loc[d_all["scenario"] != "upstream_delay", "ttd_min"].mean()),
        "mttdiag_s": float((d_all["ttdiag_min"] * 60).mean()), "p95_ttdiag_s": float((d_all["ttdiag_min"] * 60).quantile(.95)),
        "top1": float(d_all["correct_top1"].mean()), "top3": float(d_all["correct_top3"].mean()),
        "clean_batches": len(clean), "false_alarm_rate": fp,
        "methods": {m: {"label": METHODS[m], "detected": float(det.loc[det["method"] == m, "detected"].mean()),
                        "mttd_min": float(det.loc[(det["method"] == m) & det["detected"], "ttd_min"].mean()),
                        "false_alarm_rate": fp[m]} for m in METHODS},
        "wall_seconds": round(time.perf_counter() - t0, 1), "machine": machine(),
        "slos": load_slos(),
    }
    write("incidents_summary.json", {"overall": overall, "scenarios": per})
    write("incidents_log.json", [i.to_dict() for i in log.items])
    print(json.dumps({k: overall[k] for k in ("detected", "mttd_min", "mttdiag_s", "top1", "top3", "false_alarm_rate")},
                     indent=1, ensure_ascii=False))


# ------------------------------------------------------------------ 2) quy mô trên pandas (một tiến trình)
def cmd_scale_pandas(a) -> None:
    slos = load_slos()
    c = Contract.load("p1")
    ref, ref_df = build_reference(c, slos, 7)
    model = ScoreModel(ref_df, c)
    rows_out = []
    for n in a.rows:
        d, m, bt = clean_batch(c, 500, 3, n)
        d.loc[d.sample(frac=.6, random_state=1).index, ["lactate_first", "lactate_min", "lactate_max"]] = np.nan
        mon = Monitor(ref, slos)
        t = time.perf_counter(); p = profile_pandas(d, c, ref.edges); tp = time.perf_counter() - t
        t = time.perf_counter(); ch = mon.evaluate(p, m, bt); te = time.perf_counter() - t
        t = time.perf_counter(); hyp = diagnose(ch, p, ref, m); td = time.perf_counter() - t
        t = time.perf_counter(); impact(hyp[0], p, ref, model.importance, model.shift(d)); remediate(hyp[0]); ti = time.perf_counter() - t
        rows_out.append({"rows": len(d), "profile_s": tp, "evaluate_s": te, "diagnose_s": td, "impact_s": ti,
                         "top_cause": hyp[0]["cause"], "n_checks": len(ch)})
        print(rows_out[-1])
    write("scale_pandas.json", {"machine": machine(), "results": rows_out,
                                "note": "Một tiến trình pandas/numpy; lô có sự cố đọc lỗi lactate để đi qua cả chẩn đoán."})


# ------------------------------------------------------------------ 3) quy mô trên Spark (mỗi số lõi một tiến trình)
def _spark(cores: int):
    import importlib.util
    spec = importlib.util.spec_from_file_location("cf", ROOT / "tests/conftest.py")
    cf = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cf)          # cấu hình SPARK_HOME/PYSPARK_PYTHON đường dẫn ngắn trên Windows
    from pyspark.sql import SparkSession
    s = (SparkSession.builder.master(f"local[{cores}]").config("spark.driver.memory", "8g")
         .config("spark.ui.enabled", "false").config("spark.sql.shuffle.partitions", str(max(4, cores * 2)))
         .config("spark.sql.files.maxPartitionBytes", str(8 << 20)).getOrCreate())
    s.sparkContext.setLogLevel("ERROR")
    return s, cf._short


def cmd_spark_worker(a) -> None:
    from observability.profile import profile_spark
    c = Contract.load("p1")
    edges = json.loads(Path(a.edges).read_text())
    spark, short = _spark(a.cores)
    out = []
    for path in a.paths:
        # liệt kê tệp thay vì đọc thư mục: trên Windows không có winutils, Hadoop không kiểm tra được quyền thư mục
        files = sorted(Path(path).glob("*.parquet")) if Path(path).is_dir() else [Path(path)]
        sdf = spark.read.parquet(*[short(f) for f in files])
        times = []
        for _ in range(a.repeats):
            t = time.perf_counter()
            p = profile_spark(sdf, c, edges, engine=a.engine)
            times.append(time.perf_counter() - t)
        out.append({"path": Path(path).name, "rows": p["rows"], "cores": a.cores, "seconds": float(np.min(times)),
                    "all_seconds": times, "engine": p["engine"], "partitions": sdf.rdd.getNumPartitions()})
        print("RESULT " + json.dumps(out[-1]), flush=True)
    spark.stop()


def cmd_scale_spark(a) -> None:
    tmp = Path(a.tmp)
    tmp.mkdir(parents=True, exist_ok=True)
    c = Contract.load("p1")
    base, _, _ = clean_batch(c, 900, 11, 200_000)
    base = base.reset_index(drop=True)
    edges = fit_edges(base, c.numeric())
    (tmp / "edges.json").write_text(json.dumps(edges))
    paths = []
    for mil in a.millions:
        k = max(1, int(round(mil * 1e6 / len(base))))
        d = tmp / f"gold_{k * len(base)}"
        if not d.exists():
            d.mkdir()
            for j in range(k):          # nhân bản dữ liệu giả, đổi hadm_id để khoá vẫn duy nhất
                part = base.copy()
                part["hadm_id"] = part["hadm_id"] + j * 10_000_000
                part.to_parquet(d / f"part-{j:04d}.parquet", index=False, coerce_timestamps="us", row_group_size=20_000,
                                allow_truncated_timestamps=True)
        paths.append(str(d))
    results = []
    for cores in a.cores:
        cmd = [sys.executable, __file__, "spark-worker", "--cores", str(cores), "--edges", str(tmp / "edges.json"),
               "--engine", a.engine, "--repeats", str(a.repeats), "--paths", *paths]
        p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
        got = [json.loads(line[7:]) for line in p.stdout.splitlines() if line.startswith("RESULT ")]
        if p.returncode != 0 and not got:
            print(p.stdout[-3000:], p.stderr[-3000:])
            raise SystemExit(f"spark-worker lỗi với {cores} lõi")
        results += got
        for g in got:
            print(g)
    # đối chứng: pandas một tiến trình trên cùng dữ liệu
    pandas_rows = []
    for path in paths:
        files = sorted(Path(path).glob("*.parquet"))
        if len(files) * len(base) > a.pandas_max_millions * 1e6:
            continue
        t = time.perf_counter()
        df = pd.concat([pd.read_parquet(f) for f in files], ignore_index=True)
        tr = time.perf_counter() - t
        t = time.perf_counter()
        p = profile_pandas(df, c, edges)
        pandas_rows.append({"rows": p["rows"], "read_s": tr, "profile_s": time.perf_counter() - t})
        print("pandas", pandas_rows[-1])
        del df
    write("scale_spark.json", {"machine": machine(), "engine": a.engine, "results": results, "pandas": pandas_rows,
                               "note": "Spark local mode trên một máy; dữ liệu giả nhân bản từ 200.000 dòng Gold giả."})


# ------------------------------------------------------------------ 4) hình
def cmd_figures(a) -> None:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    figdir = OUT
    s = json.loads((OUT / "incidents_summary.json").read_text(encoding="utf-8"))
    sc = pd.DataFrame(s["scenarios"])
    fig, ax = plt.subplots(figsize=(7.2, 4.2))
    meths = list(METHODS)
    colors = ["#9aa5b1", "#c8a24a", "#5c8fd6", "#1f4e9c"]
    y = np.arange(len(sc))
    h = 0.2
    for i, m in enumerate(meths):
        det = sc[f"{m}_detected"].to_numpy()
        ax.barh(y + (i - 1.5) * h, det * 100, h, color=colors[i], label=METHODS[m])
    ax.set_yticks(y, sc["label"])
    ax.invert_yaxis()
    ax.set_xlabel("Tỷ lệ sự cố được phát hiện (%)")
    ax.legend(fontsize=8, loc="lower center", bbox_to_anchor=(0.4, 1.0), ncol=2, frameon=False)
    ax.spines[["top", "right"]].set_visible(False)
    fig.tight_layout()
    fig.savefig(figdir / "detection_by_method.png", dpi=200)
    plt.close(fig)

    sp = OUT / "scale_spark.json"
    if sp.exists():
        d = json.loads(sp.read_text(encoding="utf-8"))
        r = pd.DataFrame(d["results"])
        fig, ax = plt.subplots(1, 2, figsize=(7.2, 3.0))
        for k, (cores, g) in enumerate(r.groupby("cores")):
            g = g.sort_values("rows")
            ax[0].plot(g["rows"] / 1e6, g["seconds"], marker="o", label=f"Spark local[{cores}]")
        if d.get("pandas"):
            pdf = pd.DataFrame(d["pandas"]).sort_values("rows")
            ax[0].plot(pdf["rows"] / 1e6, pdf["profile_s"], marker="s", ls="--", color="gray", label="pandas 1 tiến trình")
        ax[0].set_xlabel("Số dòng (triệu)")
        ax[0].set_ylabel("Thời gian lập hồ sơ (giây)")
        ax[0].legend(fontsize=7, frameon=False)
        big = r[r["rows"] == r["rows"].max()].sort_values("cores")
        base = float(big.loc[big["cores"] == big["cores"].min(), "seconds"].iloc[0])
        ax[1].plot(big["cores"], base / big["seconds"], marker="o", label="đo được")
        ax[1].plot(big["cores"], big["cores"] / big["cores"].min(), ls=":", color="gray", label="lý tưởng")
        ax[1].set_xlabel("Số lõi")
        ax[1].set_ylabel(f"Tăng tốc ({big['rows'].iloc[0] / 1e6:.1f} triệu dòng)")
        ax[1].legend(fontsize=7, frameon=False)
        for x in ax:
            x.spines[["top", "right"]].set_visible(False)
        fig.tight_layout()
        fig.savefig(figdir / "scaling.png", dpi=200)
        plt.close(fig)
    print("Đã vẽ hình vào", figdir.relative_to(ROOT))


def main() -> None:
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("incidents"); p.add_argument("--seeds", type=int, default=10); p.add_argument("--rows", type=int, default=2000)
    p = sub.add_parser("scale-pandas"); p.add_argument("--rows", type=int, nargs="+", default=[2000, 20000, 73768, 200000])
    p = sub.add_parser("scale-spark"); p.add_argument("--tmp", required=True)
    p.add_argument("--cores", type=int, nargs="+", default=[1, 2, 4]); p.add_argument("--millions", type=float, nargs="+", default=[0.2, 1, 2, 4])
    p.add_argument("--engine", default="rdd"); p.add_argument("--repeats", type=int, default=2)
    p.add_argument("--pandas-max-millions", type=float, default=2)
    p = sub.add_parser("spark-worker"); p.add_argument("--cores", type=int); p.add_argument("--edges")
    p.add_argument("--engine", default="rdd"); p.add_argument("--repeats", type=int, default=2); p.add_argument("--paths", nargs="+")
    sub.add_parser("figures")
    a = ap.parse_args()
    {"incidents": cmd_incidents, "scale-pandas": cmd_scale_pandas, "scale-spark": cmd_scale_spark,
     "spark-worker": cmd_spark_worker, "figures": cmd_figures}[a.cmd](a)


if __name__ == "__main__":
    main()
