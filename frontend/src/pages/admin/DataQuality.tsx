import { useEffect, useState } from "react";
import { adminApi, num, pct } from "../../api";
import { ErrorBox, Kpis, Table } from "../../components/ui";

type R = Record<string, any>;

const PILLARS: [string, string][] = [
  ["freshness", "Độ tươi mới"],
  ["volume", "Khối lượng"],
  ["schema", "Lược đồ"],
  ["distribution", "Phân phối"],
  ["lineage", "Nguồn gốc"],
  ["pipeline", "Tình trạng pipeline"],
];
const PILLAR_NAME = Object.fromEntries(PILLARS);

const CHECK_NAME: Record<string, string> = {
  data_age_hours: "Dữ liệu cũ hơn lô trước (giờ)",
  batch_delay_minutes: "Lô trễ hạn (phút)",
  row_count_deviation: "Số dòng lệch so với mốc",
  duplicate_keys: "Khoá trùng",
  missing_columns: "Thiếu cột",
  forbidden_columns: "Cột bị cấm",
  type_mismatch: "Sai kiểu dữ liệu",
  extra_columns: "Cột lạ",
  null_rate_increase: "Số cột tăng tỷ lệ thiếu",
  out_of_range: "Số cột ngoài khoảng sinh lý",
  psi_over_null: "Số cột lệch phân phối (PSI)",
  label_rate_z: "Tỷ lệ kết cục lệch (z)",
  prediction_time_offset: "Sai mốc dự đoán",
  label_invalid: "Nhãn không hợp lệ",
  key_nulls: "Khoá bị thiếu",
  status: "Trạng thái lượt chạy",
  failed_steps: "Bước bị lỗi",
  slow_steps: "Bước chạy quá lâu",
};

const RUN_STATUS: Record<string, [string, string]> = {
  PASS: ["LOW", "Đạt"],
  BASELINE: ["info", "Lô làm mốc"],
  WARN: ["MEDIUM", "Cảnh báo"],
  BLOCKED: ["HIGH", "Bị chặn"],
  ERROR: ["HIGH", "Bộ giám sát lỗi"],
};
const CHECK_STATUS: Record<string, [string, string]> = {
  PASS: ["LOW", "Đạt"],
  WARN: ["MEDIUM", "Cảnh báo"],
  FAIL: ["HIGH", "Vi phạm"],
  "N/A": ["gray", "Chưa xét"],
};
const SEVERITY: Record<string, string> = { HIGH: "Nghiêm trọng", MEDIUM: "Trung bình", LOW: "Nhẹ" };
const STAGE: Record<string, string> = {
  bronze: "Bronze", silver: "Silver", cohort: "Cohort", features: "Tạo đặc trưng", gold: "Gold", pipeline: "Pipeline",
};

const Pill = ({ map, v }: { map: Record<string, [string, string]>; v: string }) => {
  const [cls, text] = map[v] ?? ["gray", v];
  return <span className={`pill ${cls}`}>{text}</span>;
};

const n = (v: unknown) => (typeof v === "number" ? v.toLocaleString("en-US") : v == null ? "–" : String(v));
const when = (s?: string) => (s ? new Date(s).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }) : "–");
const observed = (c: R) => (c.check.startsWith("row_count_deviation") ? pct(c.observed) : n(c.observed));
const checkName = (k: string) => {
  const [base, win] = k.split("@");
  return `${CHECK_NAME[base] ?? base}${win ? " (cửa sổ nhiều lô)" : ""}`;
};

function Incident({ c }: { c: R }) {
  const i: R = c.impact ?? {};
  return (
    <div className="incident">
      <div className="row">
        <span className={`pill ${i.severity}`}>{SEVERITY[i.severity] ?? i.severity}</span>
        <strong>{c.title}</strong>
        <span className="spacer" />
        <small>Phát sinh ở: {STAGE[c.stage] ?? c.stage}</small>
      </div>
      <dl>
        <dt>Dấu hiệu</dt>
        <dd>{c.evidence}{c.columns?.length > 0 && <> · <code>{c.columns.slice(0, 6).join(", ")}{c.columns.length > 6 ? ", …" : ""}</code></>}</dd>
        <dt>Tác động</dt>
        <dd>
          Bài toán {(i.tasks ?? []).join(", ")}
          {i.n_features > 0 && ` · ${i.n_features} đặc trưng`}
          {i.rows_affected != null && ` · ${n(i.rows_affected)} dòng`}
          {i.rows_share != null && ` (${pct(i.rows_share)})`}
          {(i.consumers ?? []).length > 0 && <> · ảnh hưởng tới: {i.consumers.join("; ")}</>}
        </dd>
        <dt>Khắc phục</dt>
        <dd><ol>{(c.remediation ?? []).map((x: string) => <li key={x}>{x}</li>)}</ol></dd>
      </dl>
    </div>
  );
}

export default function DataQuality() {
  const [d, setD] = useState<R | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [key, setKey] = useState<string | null>(null);
  const [runId, setRunId] = useState<string | null>(null);

  useEffect(() => {
    adminApi.observability().then(setD).catch((e) => setError(e.message));
  }, []);

  if (!d) return <><h1>Giám sát dữ liệu</h1><ErrorBox error={error} /></>;

  const batches: R[] = d.batches ?? [];
  const b = batches.find((x) => x.key === key) ?? batches[0];
  const run: R | undefined = b?.runs.find((r: R) => r.run_id === runId) ?? b?.runs[0];
  const ev: R | null = d.evaluation;

  return (
    <>
      <h1>Giám sát dữ liệu</h1>
      <p className="sub">
        Mỗi lô Gold được so với mốc tham chiếu theo sáu nhóm Data SLO trước khi phát hành. Sự cố nghiêm trọng thì lô bị chặn
        và Gold đang dùng giữ nguyên. Trang này chỉ có số tổng hợp, ô nhỏ hơn 10 ca đã che.
      </p>
      {d.demo && (
        <div className="demo-note">
          <strong>Nhật ký DEMO</strong>: các lô dưới đây là dữ liệu giả, trong đó có sự cố do nhóm gài. Khi pipeline chạy trên
          dữ liệu thật, nhật ký của lượt chạy đó sẽ thay thế.
        </div>
      )}
      {!b || !run ? (
        <div className="card"><div className="empty">Chưa có lô nào được giám sát. Chạy <code>make etl</code>, hoặc <code>make obs-demo</code> để xem thử.</div></div>
      ) : (
        <>
          <div className="row" style={{ marginBottom: 10 }}>
            <div className="seg">
              {batches.map((x) => (
                <button key={x.key} className={x.key === b.key ? "on" : ""} onClick={() => { setKey(x.key); setRunId(null); }}>
                  {x.key.replace("_synthetic", " (giả)").replace("_sample_", " mẫu ").replace(/^p/, "P")}
                </button>
              ))}
            </div>
            {b.schedule.enabled && (
              <span className={`pill ${b.schedule.late ? "HIGH" : "LOW"}`}>
                {b.schedule.late ? "Lô mới đang trễ hạn" : "Đúng lịch"} · {num(b.schedule.minutes_since_last, 0)}/{b.schedule.limit_minutes} phút
              </span>
            )}
          </div>

          <div className="card" style={{ marginBottom: 10 }}>
            <h2>Lô {b.task} · {when(run.finished_at)}{run.run_id === b.runs[0].run_id ? " · mới nhất" : ""}</h2>
            <div className="row" style={{ marginBottom: 8 }}>
              <Pill map={RUN_STATUS} v={run.status} />
              <span>{run.published ? "Đã phát hành thành Gold chính thức." : "Không phát hành, Gold đang dùng giữ nguyên."}</span>
              <span className="spacer" />
              <small>
                {n(run.rows)} dòng{run.reference_rows ? ` (mốc ${n(run.reference_rows)})` : ""} · phiên bản {run.data_version ?? "–"}
                {run.detect_seconds != null && ` · kiểm tra ${num(run.detect_seconds, 2)} giây, chẩn đoán ${run.diagnose_seconds < 0.01 ? "dưới 0.01" : num(run.diagnose_seconds, 2)} giây`}
              </small>
            </div>
            {run.error && <ErrorBox error={run.error} />}
            <Kpis items={PILLARS.map(([k, name]) => ({ k: name, v: <Pill map={CHECK_STATUS} v={run.pillars[k]} /> }))} />
            {run.quality_status && run.quality_status !== "PASSED" && (
              <p className="sub" style={{ margin: "8px 0 0" }}>Cổng chất lượng và kiểm tra rò rỉ: <strong>không đạt</strong>.</p>
            )}
          </div>

          {run.causes.length > 0 && (
            <div className="card" style={{ marginBottom: 10 }}>
              <h2>Nguyên nhân, tác động và cách khắc phục</h2>
              {run.causes.map((c: R) => <Incident key={c.cause} c={c} />)}
            </div>
          )}

          <div className="grid g2" style={{ marginBottom: 10 }}>
            <div className="card">
              <h2>Các lô gần đây</h2>
              <table className="t">
                <thead><tr><th>Thời điểm</th><th className="num">Số dòng</th><th>Kết quả</th><th>Nguyên nhân chính</th></tr></thead>
                <tbody>
                  {b.runs.map((r: R) => (
                    <tr key={r.run_id} className={`click${r.run_id === run.run_id ? " sel" : ""}`} onClick={() => setRunId(r.run_id)}>
                      <td><button className="link" onClick={() => setRunId(r.run_id)}>{when(r.finished_at)}</button></td>
                      <td className="num">{n(r.rows)}</td>
                      <td><Pill map={RUN_STATUS} v={r.status} /></td>
                      <td>{r.causes[0]?.title ?? "–"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="card">
              <h2>Kiểm tra theo Data SLO</h2>
              <Table head={["Nhóm", "Kiểm tra", "Đo được", "Kết quả"]}
                rows={run.checks.map((c: R) => [PILLAR_NAME[c.pillar] ?? c.pillar, checkName(c.check), observed(c), <Pill key="s" map={CHECK_STATUS} v={c.status} />])} />
            </div>
          </div>
        </>
      )}

      {ev && (
        <div className="card">
          <h2>Đánh giá bộ giám sát (sự cố mô phỏng trên dữ liệu giả)</h2>
          <Kpis items={[
            { k: "Phát hiện", v: pct(ev.detected), h: `${ev.n_incidents} sự cố, ${ev.n_scenarios} loại` },
            { k: "Báo nhầm", v: pct(ev.false_alarm_rate), h: `trên ${ev.clean_batches} lô sạch` },
            { k: "MTTD", v: `${num(ev.mttd_min, 1)} phút`, h: "thời gian phát hiện trung bình" },
            { k: "Chẩn đoán", v: `${num(ev.mttdiag_s, 2)} giây`, h: "thời gian trung bình" },
            { k: "Đúng nguyên nhân", v: pct(ev.top1), h: "ở vị trí đầu tiên" },
          ]} />
        </div>
      )}
    </>
  );
}
