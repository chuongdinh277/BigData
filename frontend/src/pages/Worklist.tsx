import { ChangeEvent, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api, pct, reasonText, Worklist as WorklistResult } from "../api";
import { TaskPicker, useTask } from "../components/TaskContext";
import { ErrorBox, Kpis, RiskPill } from "../components/ui";

const WHEN: Record<string, string> = {
  p1: "bệnh nhân nhập viện trong 24 giờ qua",
  p2: "bệnh nhân dự kiến xuất viện hôm nay",
  p3: "bệnh nhân dự kiến xuất viện hôm nay",
};

/** Danh sách ưu tiên hằng ngày: tải CSV cả lô → xếp hạng → K ca đầu (trong năng lực) vào hàng đợi review. */
export default function Worklist() {
  const { task } = useTask();
  const [capacity, setCapacity] = useState(10);
  const [save, setSave] = useState(true);
  const [res, setRes] = useState<WorklistResult | null>(null);
  const [file, setFile] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setBusy(true);
    setError(null);
    try {
      setRes(await api.worklist(task, f, capacity / 100, save));
      setFile(f.name);
      setShowAll(false);
    } catch (err) {
      setError(`Chấm điểm danh sách: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const exportCsv = () => {
    if (!res) return;
    const head = ["hang", "case_id", "trong_nang_luc", "xac_suat", "muc_nguy_co", "uu_tien", "ly_do", "prediction_id", "review_id"];
    const lines = res.rows.map((r) =>
      [r.rank, r.case_id, r.in_capacity ? 1 : 0, r.calibrated_probability, r.risk_level, r.priority ?? "", r.reasons.map(reasonText).join(" | "),
        r.prediction_id ?? "", r.review_id ?? ""].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","),
    );
    const blob = new Blob(["﻿" + [head.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `danh_sach_uu_tien_${task}_${res.batch_id ?? "nhap"}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const rows = res ? (showAll ? res.rows : res.rows.filter((r) => r.in_capacity)) : [];
  const v = res?.validated_capture;
  return (
    <>
      <div className="row">
        <div>
          <h1>Danh sách ưu tiên hằng ngày</h1>
          <p className="sub">
            Đầu ca, xuất danh sách {WHEN[task]} thành CSV và tải lên. Hệ thống chấm điểm cả lô, xếp theo đúng thứ tự đã
            kiểm chứng trên tập test (ca có cờ trước, theo mức ưu tiên rồi xác suất), và chỉ đưa vào hàng đợi review số ca
            mà nhóm duyệt xem kịp.
          </p>
        </div>
        <span className="spacer" />
        <TaskPicker />
      </div>
      <ErrorBox error={error} />
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="row" style={{ gap: 12, flexWrap: "wrap" }}>
          <label className="f" style={{ width: 210 }}>
            Năng lực xem trong ca (% số ca)
            <input type="number" min={1} max={100} value={capacity} onChange={(e) => setCapacity(Math.min(100, Math.max(1, Number(e.target.value) || 1)))} />
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} />
            Lưu dự đoán và đưa ca trong năng lực vào hàng đợi review
          </label>
          <span className="spacer" />
          <a className="btn" href={api.worklistTemplate(task)} download>Tải CSV mẫu</a>
          <input ref={ref} type="file" accept=".csv,text/csv" style={{ display: "none" }} onChange={upload} />
          <button className="btn primary" disabled={busy} onClick={() => ref.current?.click()}>
            {busy ? "Đang chấm điểm…" : "Tải danh sách CSV"}
          </button>
        </div>
        <p className="sub" style={{ marginTop: 8, marginBottom: 0 }}>
          Mỗi dòng một bệnh nhân, cột theo đúng tên trong file mẫu (cột <code>case_id</code> tuỳ chọn). Cột khác (họ tên, mã hồ sơ…)
          bị bỏ qua và không lưu. Ô trống = không có kết quả. Tối đa 5.000 ca mỗi lần.
        </p>
      </div>

      {res && (
        <>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="row" style={{ marginBottom: 8 }}>
              <strong>{file}</strong>
              <span className="sub" style={{ margin: "0 8px" }}>
                {res.n} ca · dùng {res.columns_used}/{res.columns_expected} cột · mô hình <code>{res.model_version}</code>
                {res.batch_id ? <> · lô <code>{res.batch_id}</code></> : " · không lưu"}
              </span>
              <span className="spacer" />
              <button className="btn" onClick={exportCsv}>Xuất danh sách (CSV)</button>
            </div>
            <Kpis
              items={[
                { k: "Cần xem trước", v: `${res.k} ca`, h: `${Math.round(res.capacity * 100)}% của ${res.n} ca` },
                { k: "Nguy cơ CAO", v: res.n_high, h: `${res.n_flagged} ca có cờ review` },
                { k: "Biến cố kỳ vọng", v: res.expected_events_total.toFixed(1), h: "tổng xác suất đã hiệu chuẩn" },
                { k: "Nằm trong K ca đầu", v: pct(res.expected_capture_share, 0), h: `${res.expected_events_in_capacity.toFixed(1)} biến cố kỳ vọng` },
                ...(v ? [{ k: "Kiểm chứng (test)", v: pct(v.positives_captured_share, 0), h: `xem ${pct(v.capacity, 0)} ca bắt được` }] : []),
              ]}
            />
            {res.ignored_columns.length > 0 && (
              <div className="sub" style={{ marginTop: 8 }}>Cột bị bỏ qua (không thuộc mô hình, không lưu): {res.ignored_columns.join(", ")}</div>
            )}
            {res.columns_used < res.columns_expected / 3 && (
              <div className="warnbar" style={{ marginTop: 8 }}>
                File chỉ có {res.columns_used}/{res.columns_expected} cột mô hình cần: nhiều ca sẽ bị gắn cờ thiếu dữ liệu và kém tin cậy.
              </div>
            )}
          </div>
          <div className="card">
            <div className="row" style={{ marginBottom: 8 }}>
              <strong>{showAll ? `Toàn bộ ${res.n} ca` : `${res.k} ca cần xem trước`}</strong>
              <span className="spacer" />
              <button className="btn" onClick={() => setShowAll((x) => !x)}>{showAll ? "Chỉ ca trong năng lực" : "Xem toàn bộ"}</button>
            </div>
            <table className="t">
              <thead>
                <tr><th>Hạng</th><th>Ca</th><th>Nguy cơ</th><th className="num">Xác suất</th><th>Ưu tiên</th><th>Lý do / yếu tố chính</th><th>Review</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.rank} style={r.in_capacity ? undefined : { opacity: 0.6 }}>
                    <td>{r.rank}</td>
                    <td><code>{r.case_id}</code></td>
                    <td><RiskPill level={r.risk_level} /></td>
                    <td className="num">{pct(r.calibrated_probability)}</td>
                    <td>{r.priority ? <span className={`pill ${r.priority === 1 ? "HIGH" : r.priority === 2 ? "MEDIUM" : "gray"}`}>P{r.priority}</span> : "–"}</td>
                    <td style={{ maxWidth: 380, fontSize: 12 }}>
                      {r.reasons.map(reasonText).join(" · ") || "–"}
                      {r.top_features && (
                        <div style={{ color: "var(--muted)" }}>
                          {r.top_features.slice(0, 3).map((f) => `${f.label} ${f.shap > 0 ? "↑" : "↓"}`).join(" · ")}
                        </div>
                      )}
                    </td>
                    <td>{r.review_id ? <Link to={`/admin/reviews?open=${r.review_id}`}>#{r.review_id}</Link> : r.in_capacity ? "–" : "ngoài năng lực"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
