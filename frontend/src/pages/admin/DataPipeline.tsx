import { useEffect, useState } from "react";
import { adminApi, num, pct } from "../../api";
import { ErrorBox, Kpis, Table } from "../../components/ui";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type R = Record<string, any>;

const n = (v: unknown) => (typeof v === "number" ? v.toLocaleString("en-US") : v == null ? "–" : String(v));

/** Dữ liệu & pipeline Spark: phễu cohort, nhãn, chất lượng Gold, các lần chạy pipeline, benchmark. */
export default function DataPipeline() {
  const [d, setD] = useState<R | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    adminApi.data().then(setD).catch((e) => setError(e.message));
  }, []);
  if (!d) return <><h1>Dữ liệu & pipeline</h1><ErrorBox error={error} /></>;

  const v: R = d.verified ?? {};
  const gold: R = v.gold_p1_v1 ?? {};
  const runs = Object.entries((d.pipeline_runs ?? {}) as Record<string, R>);
  const scaling: R[] = d.benchmark?.scaling_runs ?? [];
  const bench: R | undefined = v.benchmark_v1;

  return (
    <>
      <h1>Dữ liệu & pipeline Spark</h1>
      <p className="sub">Số liệu tổng hợp từ các lần chạy thật trên EC2 (ô nhỏ hơn 10 ca đã che). Không có dòng bệnh nhân nào trên trang này.</p>
      <ErrorBox error={error} />
      <div style={{ marginBottom: 10 }}>
        <Kpis items={[
          { k: "MIMIC-IV", v: v.mimic_version ?? "–", h: `${v.bronze?.modules?.hosp ?? "–"} bảng hosp · ${v.bronze?.modules?.icu ?? "–"} icu` },
          { k: "Bronze (nén)", v: `${v.bronze?.compressed_gb ?? "–"} GB`, h: "csv.gz trên S3" },
          { k: "Gold P1 (lượt)", v: n(gold.rows), h: `${n(gold.patients)} bệnh nhân` },
          { k: "Đặc trưng P1", v: n(gold.features), h: "theo hợp đồng Gold" },
          { k: "Tỷ lệ dương P1", v: gold.rows ? pct(gold.positives / gold.rows, 2) : "–", h: `${n(gold.positives)} ca tử vong` },
          { k: "Xét nghiệm trong cửa sổ", v: n(gold.lab_measurements_in_window), h: "−6h → +24h" },
        ]} />
      </div>

      <div className="grid g2" style={{ marginBottom: 10 }}>
        <div className="card">
          <h2>Các lớp dữ liệu (medallion trên S3)</h2>
          <Table head={["Lớp", "Đường dẫn", "Định dạng", "Phụ trách"]}
            rows={(d.layers ?? []).map((l: R) => [<strong key="l">{l.layer}</strong>, <code key="p">{l.path}</code>, l.format, l.owner])} />
        </div>
        <div className="card">
          <h2>Phễu cohort suy tim</h2>
          <Table head={["Bước", "Điều kiện", "Bệnh nhân", "Lượt nhập viện", "Loại"]}
            rows={(v.cohort_funnel ?? []).map((s: R) => [s.step, s.rule, n(s.patients), n(s.admissions), n(s.excluded)])} />
        </div>
      </div>

      <div className="grid g2" style={{ marginBottom: 10 }}>
        <div className="card">
          <h2>Nhãn ba bài toán</h2>
          <Table head={["Bài", "Kết cục", "Mốc", "Lượt", "Bệnh nhân", "Dương", "Tỷ lệ"]}
            rows={(v.labels ?? []).map((l: R) => [<strong key="t">{String(l.task).toUpperCase()}</strong>, l.name, l.index_time, n(l.admissions), n(l.patients), n(l.positives), pct(l.positive_rate, 2)])} />
          <p className="sub" style={{ margin: "6px 0 0" }}>Kiểm tra nhất quán nhãn: {n(v.label_consistency_mismatches)} ca lệch. {v.p1_deaths_outside_task ? `${n(v.p1_deaths_outside_task.n)} ca tử vong trước giờ 24 nằm ngoài P1 (${v.p1_deaths_outside_task.why}).` : ""}</p>
        </div>
        <div className="card">
          <h2>Lỗi dữ liệu đã sửa ở Dataset v1.1</h2>
          <Table head={["Vấn đề", "Bị ảnh hưởng", "Trên tổng", "Tỷ lệ"]}
            rows={(v.data_issues_fixed_in_v1_1 ?? []).map((i: R) => [i.issue, n(i.affected), n(i.of), i.share == null ? "–" : pct(i.share)])} />
          <h3>Tỷ lệ thiếu cao nhất (P1)</h3>
          <Table head={["Đặc trưng", "Tỷ lệ thiếu"]}
            rows={Object.entries((v.missing_rate_p1 ?? {}) as R).filter(([, x]) => typeof x === "number").map(([k, x]) => [<code key="k">{k}</code>, pct(x as number)])} />
        </div>
      </div>

      <div className="card" style={{ marginBottom: 10 }}>
        <h2>Các lần chạy pipeline (manifest Gold)</h2>
        {runs.length === 0 ? <div className="empty">Chưa có manifest nào trong results/data (chạy lượt A trên EC2 rồi đẩy results/ lên).</div> : (
          <Table head={["File", "Phiên bản", "Thời điểm", "Commit", "Lượt", "Dương", "Chất lượng", "Kiểm tra chéo", "Trạng thái", "Thời gian"]}
            rows={runs.map(([f, r]) => [
              <code key="f">{f}</code>, r?.data_version, r?.created_at?.replace("T", " ").slice(0, 16), <code key="c">{r?.git_commit ?? "–"}</code>,
              n(r?.summary?.rows), n(r?.summary?.positives), r?.quality_status,
              `${(r?.cross_checks ?? []).filter((c: R) => c.ok).length}/${(r?.cross_checks ?? []).length}`,
              <span key="s" className={`pill ${r?.status === "PASSED" ? "LOW" : "HIGH"}`}>{r?.status}</span>,
              r?.total_seconds != null ? `${num(r.total_seconds / 60, 1)} phút` : "–",
            ])} />
        )}
      </div>

      <div className="card">
        <h2>Benchmark khả năng mở rộng</h2>
        {scaling.length > 0 ? (
          <>
            {(d.scaling_summary ?? []).length > 0 && (
              <Table head={["Chế độ", "Cấu hình", "Core", "Số lần", "Trung vị (s)", "Speedup", "Hiệu suất", "So với đầy đủ"]}
                rows={(d.scaling_summary as R[]).map((r) => [
                  { strong: "Strong scaling (1 máy)", weak: "Weak scaling", ablation: "Ablation tối ưu", emr: "Cụm EMR (scale-out)" }[r.mode as string] ?? r.mode,
                  r.label, r.cores, r.n_runs, num(r.median_s, 1),
                  r.speedup != null ? `×${num(r.speedup, 2)}` : "–",
                  r.efficiency != null ? pct(r.efficiency, 0) : "–",
                  r.vs_full != null ? `×${num(r.vs_full, 2)}` : "–",
                ])} />
            )}
            <p className="sub" style={{ margin: "6px 0 0" }}>
              Strong: cùng dữ liệu, tăng core, speedup = t(1 core)/t(N), hiệu suất = speedup/N. Weak: dữ liệu tăng theo core,
              hiệu suất = t(nhỏ nhất)/t(N), lý tưởng 100%. Ablation: tắt từng tối ưu ở 8 core, lớn hơn ×1 là chậm hơn bản đầy đủ. Cụm EMR: cùng job trên YARN, mỗi node một executor, tăng số node; speedup so với 1 node.
            </p>
            <details style={{ marginTop: 6 }}>
              <summary className="sub">Số đo từng lần chạy ({scaling.length} dòng)</summary>
              <Table head={Object.keys(scaling[0])} rows={scaling.map((r) => Object.values(r) as string[])} />
            </details>
          </>
        ) : bench ? (
          <>
            <p className="sub">Đo sơ bộ GĐ1 ({bench.task}). Bản đầy đủ (strong/weak scaling, ablation) ở lượt C.</p>
            <Table head={["Cấu hình", "1%", "5%", "10%"]}
              rows={Object.entries(bench.seconds as Record<string, number[]>).map(([k, s]) => [<code key="k">{k}</code>, ...s.map((x) => `${x}s`)])} />
            <p className="sub" style={{ margin: "6px 0 0" }}>Hạn chế: {bench.limitation}</p>
          </>
        ) : <div className="empty">Chưa có kết quả benchmark.</div>}
      </div>
    </>
  );
}
