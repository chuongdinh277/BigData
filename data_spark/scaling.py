"""Benchmark khả năng mở rộng của pipeline Spark — bằng chứng cho yêu cầu "distributed pipeline".

Bản benchmark cũ đo một tác vụ nhỏ trên mẫu 1–10% bệnh nhân: thời gian Spark gần như KHÔNG đổi theo
cỡ mẫu (local[1]: 85.7 s → 77.1 s), nghĩa là chỉ đo chi phí cố định, và pandas chạy trên dữ liệu đã lọc
sẵn nên hai bên không cùng việc. Module này đo đúng thứ cần đo:

  sizes    Số dòng + dung lượng Bronze/Silver của 11 bảng (quy mô thật của dữ liệu).
  funnel   Phễu thu gọn labevents: toàn bộ → 20 itemid → bệnh nhân cohort → cửa sổ [−6h, +24h].
  pandas   Thử nạp TOÀN BỘ labevents bằng pandas trên cùng máy: ghi thời gian, RAM đỉnh hoặc lỗi hết bộ nhớ.
  strong   Strong scaling: cùng dữ liệu (toàn cohort), job features P1 với n = 1, 2, 4, 8 core.
           Speedup S(n) = T(1)/T(n), hiệu suất E(n) = S(n)/n, phần tuần tự ước theo Amdahl.
  weak-inputs  Tạo một lần các bản Silver + cohort đã lấy mẫu 25% / 50% bệnh nhân (cùng hàm băm subject_id).
  weak     Weak scaling: dữ liệu tăng theo số core (25% ↔ 2 core, 50% ↔ 4, 100% ↔ 8), đọc các bản ở trên.
           Bản cũ chỉ lọc cohort bằng --sample-frac nên vẫn quét TOÀN BỘ labevents/chartevents ở mọi cấu hình;
           thời gian bị chi phối bởi phần quét cố định, nên cấu hình 2 core "25%" lại chậm nhất (0.60× là giả).
  ablation Bật/tắt từng tối ưu (AQE, broadcast) trên cấu hình lớn nhất. Tắt broadcast phải tắt CẢ ngưỡng
           tự động LẪN gợi ý F.broadcast trong code (HG_EXPLICIT_BROADCAST=0); bản cũ chỉ tắt ngưỡng → đo -0%.

Mỗi cấu hình chạy --repeats lần (mặc định 3), lấy trung vị. Kết quả: results/benchmark/scaling.{csv,md,png}.

Chạy trên EC2 (Hùng bật máy; khuyến nghị m5.2xlarge 8 vCPU / 32 GB):
    python -m data_spark.scaling funnel
    python -m data_spark.scaling pandas
    python -m data_spark.scaling strong --cores 1 2 4 8
    python -m data_spark.scaling weak-inputs --cores 2 4 8
    python -m data_spark.scaling weak   --cores 2 4 8
    python -m data_spark.scaling ablation --cores 8
    python -m data_spark.scaling report
Trên cụm standalone nhiều máy (deploy/spark/): thêm --master spark://<ip-master>:7077, khi đó n = spark.cores.max.
Trên cụm EMR (deploy/emr/): --master yarn, mỗi node một executor (HG_YARN_EXEC_CORES core), n = số core × số node.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import time

from data_spark.common.io import REPO_ROOT, load_yaml

OUT = REPO_ROOT / "results" / "benchmark"
CSV = OUT / "scaling.csv"
YARN_EXEC_CORES = int(os.getenv("HG_YARN_EXEC_CORES", "4"))   # = số vCPU một node core
YARN_EXEC_MEM = os.getenv("HG_YARN_EXEC_MEM", "9g")
# tên → (cấu hình Spark, biến môi trường thêm)
ABLATIONS = {
    "full": ("", {}),
    "no_aqe": ("spark.sql.adaptive.enabled=false", {}),
    "no_broadcast": ("spark.sql.autoBroadcastJoinThreshold=-1", {"HG_EXPLICIT_BROADCAST": "0"}),
    "no_aqe_no_broadcast": ("spark.sql.adaptive.enabled=false,spark.sql.autoBroadcastJoinThreshold=-1",
                            {"HG_EXPLICIT_BROADCAST": "0"}),
}
# Nhãn của lượt đo cũ không hợp lệ: chỉ tắt ngưỡng tự động, gợi ý F.broadcast trong code vẫn chạy
INVALID_ABLATION_LABELS = {"no_auto_broadcast"}


def _subject_sample(df, frac: float):
    """Cùng một hàm băm cho mọi bảng (ép long trước khi băm để kiểu int/long không đổi kết quả)."""
    from pyspark.sql import functions as F
    return df.filter(F.pmod(F.hash(F.col("subject_id").cast("long")), F.lit(10000)) < int(round(frac * 10000)))


def weak_root(frac: float) -> tuple[str, str]:
    cfg = load_yaml("configs/data.yaml")
    silver = cfg["paths"]["silver"].rstrip("/")
    processed = cfg["paths"]["processed"].rstrip("/")
    tag = f"weak_{int(round(frac * 100))}"
    return f"{silver}_{tag}", f"{processed}/_{tag}/cohort"


def _append(row: dict) -> None:
    import csv
    OUT.mkdir(parents=True, exist_ok=True)
    new = not CSV.exists()
    with CSV.open("a", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=["mode", "label", "cores", "frac", "repeat", "seconds", "ok", "note"])
        if new:
            w.writeheader()
        w.writerow(row)


def _run_features(master: str, cores: int, frac: float | None, extra_conf: str, out_suffix: str,
                  extra_env: dict | None = None) -> tuple[float, bool, str]:
    cfg = load_yaml("configs/data.yaml")
    gold = cfg["paths"]["gold"].rstrip("/")
    env = dict(os.environ)
    env.update(extra_env or {})
    conf = [extra_conf] if extra_conf else []
    if master.startswith("spark://"):
        env["HG_SPARK_MASTER"] = master
        conf.append(f"spark.cores.max={cores}")
    elif master == "yarn":
        # Cụm EMR/YARN: mỗi executor chiếm trọn một node core (vd 4 core/9g trên m5.xlarge, 2 core/4g trên
        # m5.large), nên cores = YARN_EXEC_CORES × số node. Tắt cấp phát động để số executor cố định trong suốt phép đo.
        env["HG_SPARK_MASTER"] = "yarn"
        conf += ["spark.dynamicAllocation.enabled=false", f"spark.executor.instances={max(1, cores // YARN_EXEC_CORES)}",
                 f"spark.executor.cores={YARN_EXEC_CORES}", f"spark.executor.memory={YARN_EXEC_MEM}",
                 "spark.executor.memoryOverhead=1g"]
    else:
        env["HG_SPARK_MASTER"] = f"local[{cores}]"
    env["HG_SPARK_CONF"] = ",".join(c for c in conf if c)
    env["HG_SHUFFLE_PARTITIONS"] = str(max(4, 3 * cores))  # 2–3 × số core, AQE gộp tiếp
    cmd = [sys.executable, "-m", "data_spark.features", "--skip-verify", "--out", f"{gold}/p1/_bench_{out_suffix}",
           "--report", str(OUT / f"_features_{out_suffix}.md")]
    if frac:
        # Đọc bản Silver + cohort ĐÃ lấy mẫu (weak-inputs): dữ liệu đầu vào thật sự nhỏ đi theo frac
        root, cohort = weak_root(frac)
        cmd += ["--root", root, "--cohort", cohort]
    t0 = time.perf_counter()
    r = subprocess.run(cmd, cwd=REPO_ROOT, env=env, capture_output=True, text=True)
    return time.perf_counter() - t0, r.returncode == 0, (r.stderr or "")[-300:].replace("\n", " ")


def cmd_strong(a) -> None:
    for n in a.cores:
        for k in range(a.repeats):
            s, ok, err = _run_features(a.master, n, None, "", f"strong{n}")
            label = f"{n // YARN_EXEC_CORES} node ({n} core)" if a.master == "yarn" else f"{n} core"
            _append({"mode": "strong", "label": label, "cores": n, "frac": 1.0, "repeat": k, "seconds": round(s, 1),
                     "ok": ok, "note": "" if ok else err})
            print(f"strong n={n} lần {k + 1}: {s:.1f}s {'OK' if ok else 'LỖI'}")


def cmd_weak_inputs(a) -> None:
    """Ghi một lần các bản Silver + cohort chỉ gồm frac bệnh nhân (frac = n / n_max). Bảng không có
    subject_id (từ điển d_*) được chép nguyên. Ghi số dòng từng bảng để báo cáo chứng minh dữ liệu đã nhỏ đi."""
    from data_spark.common.io import TABLE_SPECS
    from data_spark.common.session import get_spark

    cfg = load_yaml("configs/data.yaml")
    silver = cfg["paths"]["silver"].rstrip("/")
    processed = cfg["paths"]["processed"].rstrip("/")
    spark = get_spark("hg-weak-inputs")
    top = max(a.cores)
    summary = {}
    for n in a.cores:
        frac = n / top
        if frac >= 1:
            continue
        root, cohort_out = weak_root(frac)
        rows = {}
        for table, spec in TABLE_SPECS.items():
            src = f"{silver}/{spec['module']}/{table}"
            try:
                df = spark.read.parquet(src)
            except Exception:  # noqa: BLE001 — bảng không dùng cho P1 có thể chưa có Silver
                continue
            if "subject_id" in df.columns:
                df = _subject_sample(df, frac)
            df.write.mode("overwrite").parquet(f"{root}/{spec['module']}/{table}")
            rows[table] = spark.read.parquet(f"{root}/{spec['module']}/{table}").count()
        coh = _subject_sample(spark.read.parquet(f"{processed}/cohort"), frac)
        coh.write.mode("overwrite").parquet(cohort_out)
        rows["cohort"] = spark.read.parquet(cohort_out).count()
        summary[f"{frac:.2f}"] = {"root": root, "cohort": cohort_out, "rows": rows}
        print(f"frac={frac:.2f}: labevents {rows.get('labevents', 0):,} dòng, cohort {rows['cohort']:,} lượt")
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "weak_inputs.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    spark.stop()


def cmd_weak(a) -> None:
    top = max(a.cores)
    for n in a.cores:
        frac = n / top
        for k in range(a.repeats):
            s, ok, err = _run_features(a.master, n, frac if frac < 1 else None, "", f"weak{n}")
            _append({"mode": "weak", "label": f"{n} core / {frac:.0%}", "cores": n, "frac": frac, "repeat": k,
                     "seconds": round(s, 1), "ok": ok, "note": "" if ok else err})
            print(f"weak n={n} frac={frac:.2f} lần {k + 1}: {s:.1f}s")


def cmd_ablation(a) -> None:
    n = max(a.cores)
    for name, (conf, env) in ABLATIONS.items():
        for k in range(a.repeats):
            s, ok, err = _run_features(a.master, n, None, conf, f"abl_{name}", env)
            _append({"mode": "ablation", "label": name, "cores": n, "frac": 1.0, "repeat": k, "seconds": round(s, 1),
                     "ok": ok, "note": "" if ok else err})
            print(f"ablation {name} lần {k + 1}: {s:.1f}s")


def cmd_funnel(_a) -> None:
    """Đếm số dòng labevents qua từng bước lọc — hình phễu cho báo cáo."""
    from pyspark.sql import functions as F

    from data_spark.common.io import read_table
    from data_spark.common.session import get_spark

    cfg, items = load_yaml("configs/data.yaml"), load_yaml("configs/feature_items.yaml")
    spark = get_spark("hg-funnel")
    labs = read_table(spark, cfg["paths"]["silver"], "labevents", "silver")
    ids = [int(i) for c in items["labs"].values() for i in c["itemids"]]
    cohort = spark.read.parquet(f"{cfg['paths']['processed'].rstrip('/')}/cohort")
    steps = {}
    t0 = time.perf_counter()
    steps["labevents toàn bộ"] = labs.count()
    f1 = labs.filter(F.col("itemid").isin(ids))
    steps["20 xét nghiệm dùng làm đặc trưng"] = f1.count()
    subj = F.broadcast(cohort.select("subject_id").distinct())
    f2 = f1.join(subj, "subject_id")
    steps["thuộc bệnh nhân cohort suy tim"] = f2.count()
    def window_join(broadcast: bool):
        win = cohort.select("subject_id", "hadm_id", "admittime")
        return f1.join(F.broadcast(win) if broadcast else win, "subject_id").filter(
            (F.col("charttime") >= F.expr("admittime - INTERVAL 6 HOURS"))
            & (F.col("charttime") <= F.expr("admittime + INTERVAL 24 HOURS")))

    steps["trong cửa sổ [−6h, +24h] của lượt nhập viện"] = window_join(True).count()
    res = {"steps": steps, "seconds": round(time.perf_counter() - t0, 1), "plans": _save_plans(spark, window_join)}
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "funnel.json").write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
    for k, v in steps.items():
        print(f"{v:>14,}  {k}")
    spark.stop()


def _save_plans(spark, make_query) -> dict:
    """Lưu physical plan của phép join cửa sổ — bằng chứng tối ưu của Spark cho báo cáo (bổ sung cho ảnh Spark UI):
    có broadcast → BroadcastHashJoin, không trộn (shuffle) bảng labevents lớn; tắt broadcast → SortMergeJoin + Exchange."""
    plan_dir = OUT / "plans"
    plan_dir.mkdir(parents=True, exist_ok=True)
    old = spark.conf.get("spark.sql.autoBroadcastJoinThreshold")
    out = {}
    for name, broadcast, threshold in (("broadcast", True, old), ("no_broadcast", False, "-1")):
        spark.conf.set("spark.sql.autoBroadcastJoinThreshold", threshold)
        text = spark._jvm.PythonSQLUtils.explainString(make_query(broadcast)._jdf.queryExecution(), "formatted")
        (plan_dir / f"funnel_window_join_{name}.txt").write_text(text, encoding="utf-8")
        out[name] = {"BroadcastHashJoin": "BroadcastHashJoin" in text, "SortMergeJoin": "SortMergeJoin" in text,
                     "exchanges": text.count("Exchange"), "file": f"results/benchmark/plans/funnel_window_join_{name}.txt"}
    spark.conf.set("spark.sql.autoBroadcastJoinThreshold", old)
    return out


def cmd_sizes(_a) -> None:
    """Quy mô dữ liệu thật: số dòng (Spark count trên Silver) + dung lượng nén Bronze (csv.gz) và Silver
    (Parquet) của từng bảng dùng trong dự án. Đây là con số trả lời "vì sao đây là bài toán Big Data"."""
    from data_spark.common.io import TABLE_SPECS
    from data_spark.common.session import get_spark

    cfg = load_yaml("configs/data.yaml")
    spark = get_spark("hg-sizes")
    jvm, conf = spark._jvm, spark._jsc.hadoopConfiguration()

    def nbytes(uri: str) -> int | None:
        try:
            path = jvm.org.apache.hadoop.fs.Path(uri)
            return int(path.getFileSystem(conf).getContentSummary(path).getLength())
        except Exception:  # noqa: BLE001
            return None

    rows = []
    for table, spec in TABLE_SPECS.items():
        silver = f"{cfg['paths']['silver'].rstrip('/')}/{spec['module']}/{table}"
        bronze = f"{cfg['paths']['bronze'].rstrip('/')}/{spec['module']}/{table}.csv.gz"
        t0 = time.perf_counter()
        n = spark.read.parquet(silver).count()
        rows.append({"table": table, "module": spec["module"], "rows": n, "bronze_gz_bytes": nbytes(bronze),
                     "silver_parquet_bytes": nbytes(silver), "count_seconds": round(time.perf_counter() - t0, 1)})
        print(f"{table:18} {n:>14,} dòng")
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "table_sizes.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    spark.stop()


def cmd_pandas(_a) -> None:
    """Thử nạp toàn bộ labevents (6 cột) bằng pandas trên cùng máy. Chạy trong tiến trình con để
    nếu hết bộ nhớ thì chỉ tiến trình con chết; ghi thời gian, RAM đỉnh hoặc lý do thất bại."""
    cfg = load_yaml("configs/data.yaml")
    path = f"{cfg['paths']['bronze'].rstrip('/').replace('s3a://', 's3://')}/hosp/labevents.csv.gz"
    code = (
        "import pandas as pd, time, resource, json, sys\n"
        "t=time.perf_counter()\n"
        f"df=pd.read_csv({path!r}, usecols=['subject_id','hadm_id','itemid','charttime','valuenum','valueuom'])\n"
        "print(json.dumps({'rows': len(df), 'seconds': time.perf_counter()-t,"
        " 'peak_rss_gb': resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1024/1024}))\n"
    )
    t0 = time.perf_counter()
    r = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True)
    res = {"engine": "pandas", "source": path, "returncode": r.returncode, "wall_seconds": round(time.perf_counter() - t0, 1)}
    if r.returncode == 0:
        res.update(json.loads(r.stdout.strip().splitlines()[-1]))
    else:
        res["failure"] = "bị hệ điều hành dừng (hết bộ nhớ, mã -9/137)" if r.returncode in (-9, 137) else (r.stderr or "")[-400:]
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "pandas_full_load.json").write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(res, ensure_ascii=False, indent=2))


def _median_table():
    import pandas as pd
    df = pd.read_csv(CSV)
    df = df[df["ok"]]
    return df.groupby(["mode", "label", "cores", "frac"], as_index=False)["seconds"].agg(["median", "std", "count"]).reset_index()


def cmd_report(_a) -> None:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    t = _median_table()
    L = ["# Benchmark khả năng mở rộng của pipeline Spark", "",
         "Job đo: `data_spark.features` (Gold P1, toàn cohort) — đọc Silver Parquet trên S3, lọc, join, tổng hợp cửa sổ thời gian.",
         "Mỗi cấu hình chạy nhiều lần, báo trung vị. Nhiều core trên một máy KHÔNG tương đương nhiều máy (chung đĩa, mạng tới S3).", ""]
    st = t[t["mode"] == "strong"].sort_values("cores")
    if len(st):
        t1 = float(st.iloc[0]["median"]) * float(st.iloc[0]["cores"])  # chuẩn hóa nếu không có n=1
        L += ["## Strong scaling (cùng dữ liệu, tăng core)", "", "| Core | Trung vị (s) | Speedup S(n) | Hiệu suất E(n) | Lần chạy |", "|---:|---:|---:|---:|---:|"]
        base = float(st.iloc[0]["median"]) if int(st.iloc[0]["cores"]) == 1 else t1
        for r in st.itertuples():
            s = base / r.median
            L.append(f"| {r.cores} | {r.median:.1f} | {s:.2f} | {s / r.cores:.0%} | {r.count} |")
        if len(st) >= 2:
            n, s = float(st.iloc[-1]["cores"]), base / float(st.iloc[-1]["median"])
            serial = (n / s - 1) / (n - 1) if n > 1 else float("nan")
            L += ["", f"Theo định luật Amdahl, S(n) = 1 / (f + (1 − f)/n) → phần tuần tự ước tính f ≈ **{serial:.0%}** "
                      "(đọc file, lập kế hoạch, ghi kết quả)."]
    wk = t[t["mode"] == "weak"].sort_values("cores")
    if len(wk):
        b = float(wk.iloc[0]["median"])
        L += ["", "## Weak scaling (dữ liệu tăng theo số core)", "",
              "Lý tưởng: thời gian không đổi (1.00×). Hiệu suất weak = T(nhỏ nhất) / T(n).", "",
              "| Cấu hình | Trung vị (s) | So với cấu hình nhỏ nhất | Hiệu suất weak |", "|---|---:|---:|---:|"]
        L += [f"| {r.label} | {r.median:.1f} | {r.median / b:.2f}× | {b / r.median:.0%} |" for r in wk.itertuples()]
        wi = OUT / "weak_inputs.json"
        if wi.exists():
            L += ["", "Dữ liệu đầu vào của từng cấu hình (số dòng sau lấy mẫu theo bệnh nhân):", ""]
            for frac, v in json.loads(wi.read_text(encoding="utf-8")).items():
                L.append(f"- {float(frac):.0%}: labevents {v['rows'].get('labevents', 0):,} dòng, "
                         f"chartevents {v['rows'].get('chartevents', 0):,} dòng, cohort {v['rows'].get('cohort', 0):,} lượt")
        else:
            L += ["", "> Cảnh báo: chưa có `weak_inputs.json`. Nếu các lượt đo dùng `--sample-frac` (chỉ lọc cohort) thì "
                      "mọi cấu hình đều quét toàn bộ labevents, và bảng trên đo chi phí quét cố định chứ không phải weak scaling."]
    ab = t[t["mode"] == "ablation"]
    if len(ab):
        ok_ab = ab[~ab["label"].isin(INVALID_ABLATION_LABELS)]
        full = float(ok_ab[ok_ab["label"] == "full"]["median"].iloc[0]) if (ok_ab["label"] == "full").any() else None
        L += ["", "## Ablation tối ưu", "", "| Cấu hình | Trung vị (s) | Chậm hơn bản đầy đủ |", "|---|---:|---:|"]
        L += [f"| {r.label} | {r.median:.1f} | {(r.median / full - 1):+.0%} |" if full else f"| {r.label} | {r.median:.1f} | – |"
              for r in ok_ab.itertuples()]
        if ab["label"].isin(INVALID_ABLATION_LABELS).any():
            L += ["", "> Đã bỏ lượt đo `no_auto_broadcast` cũ: nó chỉ đặt `autoBroadcastJoinThreshold=-1`, mà code gọi "
                      "`F.broadcast(...)` tường minh nên join vẫn là BroadcastHashJoin (kết quả -0% không đo gì). "
                      "Lượt `no_broadcast` mới tắt cả hai (`HG_EXPLICIT_BROADCAST=0`)."]
    for name, title in (("table_sizes.json", "Quy mô từng bảng"), ("funnel.json", "Phễu thu gọn labevents"),
                        ("pandas_full_load.json", "pandas nạp toàn bộ labevents")):
        p = OUT / name
        if p.exists():
            L += ["", f"## {title}", "", "```json", p.read_text(encoding="utf-8"), "```"]
    (OUT / "scaling.md").write_text("\n".join(L) + "\n", encoding="utf-8")
    if len(st) >= 2:
        fig, ax = plt.subplots(1, 2, figsize=(9, 3.4))
        ax[0].plot(st["cores"], st["median"], "o-")
        ax[0].set_xlabel("Số core")
        ax[0].set_ylabel("Thời gian (s)")
        ax[0].set_title("Strong scaling")
        sp = base / st["median"]
        ax[1].plot(st["cores"], sp, "o-", label="Thực tế")
        ax[1].plot(st["cores"], st["cores"] / st["cores"].iloc[0], "k:", label="Tuyến tính")
        ax[1].set_xlabel("Số core")
        ax[1].set_ylabel("Speedup")
        ax[1].legend()
        fig.tight_layout()
        fig.savefig(OUT / "scaling.png", dpi=150)
    print(f"Đã ghi {OUT / 'scaling.md'}")


def main(argv=None) -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mode", choices=["sizes", "funnel", "pandas", "strong", "weak-inputs", "weak", "ablation", "report"])
    ap.add_argument("--cores", nargs="+", type=int, default=[1, 2, 4, 8])
    ap.add_argument("--repeats", type=int, default=3)
    ap.add_argument("--master", default="local", help="local (mặc định), spark://<ip>:7077, hoặc yarn (cụm EMR)")
    a = ap.parse_args(argv)
    {"sizes": cmd_sizes, "funnel": cmd_funnel, "pandas": cmd_pandas, "strong": cmd_strong,
     "weak-inputs": cmd_weak_inputs, "weak": cmd_weak,
     "ablation": cmd_ablation, "report": cmd_report}[a.mode](a)


if __name__ == "__main__":
    main()
