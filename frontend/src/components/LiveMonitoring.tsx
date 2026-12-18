import { ChangeEvent, useCallback, useEffect, useRef, useState } from "react";
import { api, num, pct, Task } from "../api";
import { DemoPill, ErrorBox, Kpis, Table } from "./ui";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type R = Record<string, any>;
export const STATUS_CLS: Record<string, string> = {
  "ỔN ĐỊNH": "LOW",
  "THEO DÕI": "MEDIUM",
  "CẢNH BÁO": "HIGH",
  "CHƯA ĐỦ MẪU": "gray",
  "CHƯA ĐỦ NHÃN": "gray",
};
const Status = ({ s }: { s: string }) => <span className={`pill ${STATUS_CLS[s] ?? "gray"}`}>{s}</span>;
const LABEL_WAIT: Record<Task, string> = { p1: "khi ra viện", p2: "sau 30 ngày", p3: "sau 90 ngày" };

/** Giám sát sau triển khai trên chính các dự đoán ứng dụng đã phục vụ: drift dữ liệu (ngay) + drift mô hình (khi có kết cục). */
export default function LiveMonitoring({ task }: { task: Task }) {
  const [size, setSize] = useState(200);
  const [mode, setMode] = useState<"batch" | "day">("batch");
  const [m, setM] = useState<R | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [imp, setImp] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .monitoring(task, size, mode)
      .then((r) => {
        setM(r);
        setSel(null);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [task, size, mode]);
  useEffect(load, [load]);

  const importFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setError(null);
    try {
      const r = await api.importOutcomes(task, f);
      setImp(`${f.name}: ghép theo ${r.matched_by} · mới ${r.created} · sửa ${r.updated}` +
        (r.n_not_found ? ` · không tìm thấy ${r.n_not_found} (${r.not_found.slice(0, 5).join(", ")}…)` : "") +
        (r.n_invalid ? ` · nhãn không hợp lệ ${r.n_invalid}` : ""));
      load();
    } catch (err) {
      setError(`Nhập kết cục: ${(err as Error).message}`);
    }
  };

  const windows: R[] = m?.windows ?? [];
  const shown = sel ?? windows.length - 1;
  const w = windows[shown];
  const base = m?.baseline;

  return (
    <div className="card">
      <div className="row">
        <h2 style={{ margin: 0 }}>Giám sát trực tuyến trên dự đoán đã phục vụ</h2>
        {m && <Status s={m.status} />}
        {m?.demo && <DemoPill />}
        <span className="spacer" />
        <label className="row" style={{ gap: 4 }}>
          Cửa sổ
          <select style={{ width: "auto" }} value={mode} onChange={(e) => setMode(e.target.value as "batch" | "day")}>
            <option value="batch">theo lô</option>
            <option value="day">theo ngày</option>
          </select>
        </label>
        {mode === "batch" && (
          <select style={{ width: "auto" }} value={size} onChange={(e) => setSize(Number(e.target.value))}>
            {[100, 200, 500, 1000].map((s) => <option key={s} value={s}>{s} dự đoán/lô</option>)}
          </select>
        )}
        <input ref={fileRef} type="file" accept=".csv,text/csv" style={{ display: "none" }} onChange={importFile} />
        <button className="btn" title="CSV gồm cột case_id (hoặc prediction_id) và label (1 = có biến cố, 0 = không)"
          onClick={() => fileRef.current?.click()}>Nhập kết cục (CSV)</button>
        <button className="btn" onClick={load} disabled={loading}>{loading ? "Đang tính…" : "Làm mới"}</button>
      </div>
      {imp && <div className="sub" style={{ marginTop: 6 }}>✓ {imp}</div>}
      {m?.recommendation && m.n_predictions > 0 && (
        <div className={m.recommendation.level === "HIGH" ? "err" : m.recommendation.level === "MEDIUM" ? "warnbar" : "sub"}
          style={{ marginTop: 8, padding: m.recommendation.level === "LOW" ? 0 : undefined }}>
          <strong>Việc cần làm: </strong>{m.recommendation.text}
          {m.recommendation.evidence_v2 && (
            <div style={{ fontSize: 12, marginTop: 4, opacity: 0.85 }}>
              Bằng chứng V2 ({m.recommendation.evidence_v2.period}): giữ nguyên ROC {num(m.recommendation.evidence_v2.static?.roc_auc)} ·
              O/E {num(m.recommendation.evidence_v2.static?.oe_ratio, 2)}; hiệu chỉnh lại O/E {num(m.recommendation.evidence_v2.recalibrate?.oe_ratio, 2)};
              huấn luyện lại ROC {num(m.recommendation.evidence_v2.retrain?.roc_auc)} · O/E {num(m.recommendation.evidence_v2.retrain?.oe_ratio, 2)}.
            </div>
          )}
        </div>
      )}
      <p className="sub" style={{ marginTop: 6 }}>
        Drift dữ liệu đo ngay trên đầu vào (PSI so với tham chiếu trong gói mô hình; mỗi đặc trưng có ngưỡng null riêng theo cỡ cửa sổ
        và cỡ tập tham chiếu nên lô nhỏ không báo động giả). Drift mô hình cần kết cục thật, đến {LABEL_WAIT[task]}: ghi ở trang Lịch sử
        dự đoán hoặc <code>POST /outcomes</code>, rồi so O/E (kiểm định z), ROC-AUC, PR-AUC với mức nền dev của gói.
      </p>
      <ErrorBox error={error} />
      {m && m.n_predictions === 0 && (
        <div className="empty">
          Chưa có dự đoán nào của phiên bản <code>{m.model_version}</code>. Để xem thử: <code>python tools/simulate_monitoring.py --task {task}</code>
        </div>
      )}
      {m && m.n_predictions > 0 && (
        <>
          <Kpis
            items={[
              { k: "Dự đoán", v: m.n_predictions, h: m.other_versions_excluded ? "chỉ phiên bản đang phục vụ" : undefined },
              { k: "Có kết cục", v: pct(m.n_labeled / m.n_predictions, 0), h: `${m.n_labeled} ca` },
              { k: "Drift dữ liệu", v: <Status s={m.current.data_status} />, h: m.current.data_window },
              { k: "Drift mô hình", v: <Status s={m.current.model_status} />, h: m.current.model_window },
              { k: "Tham chiếu", v: m.reference_n ?? "–", h: "ca dev trong gói" },
            ]}
          />
          {m.alerts?.length > 0 && (
            <ul style={{ margin: "10px 0 0", paddingLeft: 18 }}>
              {m.alerts.map((a: string) => <li key={a}>{a}</li>)}
            </ul>
          )}
          <div style={{ marginTop: 12, overflowX: "auto" }}>
            <Table
              head={["Cửa sổ", "n", "Dự đoán TB", "Drift dữ liệu", "Đặc trưng lệch", "PSI điểm", "Có nhãn", "Tỷ lệ thật", "O/E (z)", "ROC-AUC", "PR-AUC", "ECE", "Drift mô hình", ""]}
              rows={windows.map((x, i) => [
                x.window,
                x.n,
                pct(x.mean_predicted),
                <Status key="d" s={x.data.status} />,
                x.data.n_features ? `${x.data.n_drifted}/${x.data.n_features}` : "–",
                num(x.data.score_psi),
                pct(x.label_coverage, 0),
                pct(x.model.observed_rate),
                x.model.oe_ratio == null ? "–" : `${num(x.model.oe_ratio, 2)} (${x.model.oe_z >= 0 ? "+" : ""}${num(x.model.oe_z, 1)})`,
                num(x.model.roc_auc),
                num(x.model.pr_auc),
                num(x.model.ece, 3),
                <Status key="m" s={x.model.status} />,
                <button key="b" className="btn" disabled={i === shown} onClick={() => setSel(i)}>Xem</button>,
              ])}
            />
          </div>
          {base && (
            <p className="sub" style={{ marginTop: 8 }}>
              Mức nền dev OOF của gói: ROC-AUC {num(base.roc_auc)}, PR-AUC {num(base.pr_auc)}, tỷ lệ dương {pct(base.positive_rate)}, ECE {num(base.ece, 3)}.
              Ngưỡng: O/E |z| &gt; 2 theo dõi, &gt; 3 cảnh báo; ROC-AUC giảm &gt; 0.05 / 0.10; PR-AUC dưới 75% / 50% mức nền (cần ≥ {m.rules.min_positive} ca dương).
            </p>
          )}
          {w && (
            <div style={{ marginTop: 10 }}>
              <h3 style={{ margin: "0 0 6px" }}>
                {w.window}: đặc trưng lệch nhiều nhất{" "}
                <span className="sub">({new Date(w.start).toLocaleString("vi-VN")} → {new Date(w.end).toLocaleString("vi-VN")})</span>
              </h3>
              {w.data.reasons?.length > 0 && <p className="sub">{w.data.reasons.join("; ")}</p>}
              {w.model.reasons?.length > 0 && <p className="sub">{w.model.reasons.join("; ")}</p>}
              <Table
                head={["Đặc trưng", "PSI", "Ngưỡng null", "Lệch?", "Tỷ lệ thiếu (tham chiếu → cửa sổ)"]}
                rows={(w.data.top_features ?? []).map((f: R) => [
                  <code key="f">{f.feature}</code>,
                  num(f.psi),
                  num(f.null_threshold),
                  f.drifted ? <span key="y" className="pill HIGH">Có</span> : <span key="n" className="pill gray">Không</span>,
                  `${pct(f.missing_rate_ref)} → ${pct(f.missing_rate_cur)}`,
                ])}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
