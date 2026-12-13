import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import { api, DemoCase, FeatureValue, Field, PdfExtract } from "../api";
import { TaskPicker, useTask } from "../components/TaskContext";
import { ErrorBox, TrustCard } from "../components/ui";

const GROUP_TEXT: Record<string, string> = {
  demographic_admission: "Nhân khẩu học và nhập viện",
  history: "Tiền sử",
  stay: "Đợt nằm viện",
  labs: "Xét nghiệm",
  vitals_icu: "Sinh hiệu ICU",
};

/** Màn hình Dự đoán (Hùng): chọn bài toán, chọn ca demo hoặc nhập tay, nhận Thẻ tin cậy. */
export default function Predict() {
  const { task, setLast, last } = useTask();
  const [fields, setFields] = useState<Field[]>([]);
  const [cases, setCases] = useState<DemoCase[]>([]);
  const [values, setValues] = useState<Record<string, FeatureValue>>({});
  const [caseId, setCaseId] = useState("demo-case");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdf, setPdf] = useState<(PdfExtract & { file: string }) | null>(null);
  const [reading, setReading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setError(null);
    Promise.all([api.schema(task), api.cases(task)])
      .then(([s, c]) => {
        setFields(s.fields);
        setCases(c);
        setValues(c[0]?.features ?? {});
        setCaseId(c[0]?.case_id ?? "demo-case");
        setPdf(null);
      })
      .catch((e) => setError(e.message));
  }, [task]);

  const groups = useMemo(() => {
    const g: Record<string, Field[]> = {};
    fields.filter((f) => !f.name.endsWith("_missing")).forEach((f) => (g[f.group] ??= []).push(f));
    return g;
  }, [fields]);

  const set = (f: Field, raw: string) => {
    const v = raw === "" ? null : f.dtype === "object" ? raw : Number(raw);
    setValues((old) => ({ ...old, [f.name]: v }));
  };

  const label = (name: string) => fields.find((f) => f.name === name)?.label ?? name;

  const readPdf = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setReading(true);
    setError(null);
    try {
      const r = await api.extractPdf(task, file);
      // Bắt đầu từ form TRỐNG: chỉ những gì đọc được từ PDF; ô không có trong PDF để trống (thiếu ≠ bình thường)
      setValues(r.fields);
      const stem = file.name.replace(/\.pdf$/i, "").replace(/[^A-Za-z0-9_.-]+/g, "-").slice(0, 40) || "ca";
      setCaseId(`pdf-${stem}`);
      setPdf({ ...r, file: file.name });
    } catch (err) {
      setError(`Đọc PDF: ${(err as Error).message}`);
    } finally {
      setReading(false);
    }
  };

  const run = async () => {
    setBusy(true);
    setError(null);
    try {
      // không gửi cờ _missing: gói mô hình tự suy ra từ giá trị (thiếu ≠ bình thường)
      const payload = Object.fromEntries(Object.entries(values).filter(([k]) => !k.endsWith("_missing")));
      setLast(await api.predict(task, caseId, payload));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="row">
        <div>
          <h1>Dự đoán nguy cơ</h1>
          <p className="sub">Nhập thông tin bệnh nhân hoặc chọn ca demo. Kết quả gồm xác suất đã hiệu chuẩn, giải thích, độ tin cậy và cờ xem xét thủ công.</p>
        </div>
        <span className="spacer" />
        <TaskPicker />
      </div>
      <ErrorBox error={error} />
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="row">
          <strong>Ca demo:</strong>
          {cases.map((c) => (
            <button key={c.case_id} className={`btn ${caseId === c.case_id ? "primary" : ""}`} title={c.description}
              onClick={() => { setValues(c.features); setCaseId(c.case_id); setPdf(null); }}>
              {c.title}
            </button>
          ))}
          <span className="spacer" />
          <input ref={fileRef} type="file" accept="application/pdf,.pdf" style={{ display: "none" }} onChange={readPdf} />
          <button className="btn" disabled={reading || !fields.length} onClick={() => fileRef.current?.click()}
            title="Phiếu xét nghiệm / giấy ra viện dạng PDF có chữ (không phải ảnh scan). File không được lưu lại.">
            {reading ? "Đang đọc PDF…" : "Đọc từ PDF"}
          </button>
          <button className="btn primary" disabled={busy || !fields.length} onClick={run}>
            {busy ? "Đang dự đoán…" : "Dự đoán"}
          </button>
        </div>
      </div>

      {last && last.task === task && (
        <div style={{ marginBottom: 18 }}>
          <TrustCard r={last} />
        </div>
      )}

      {pdf && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="row">
            <strong>Đã đọc từ PDF: {pdf.file}</strong>
            <span className="sub" style={{ margin: "0 8px" }}>
              {pdf.n_fields} / {pdf.n_schema_fields} ô được điền · {pdf.n_pages} trang
            </span>
            <span className="spacer" />
            <button className="btn" onClick={() => setPdf(null)}>Ẩn</button>
          </div>
          <div className="warnbar" style={{ margin: "8px 0" }}>
            Giá trị được đọc tự động. Kiểm tra từng ô (tô vàng bên dưới) với phiếu gốc trước khi bấm Dự đoán.
            Ô không có trong PDF để trống: mô hình coi là <em>không có kết quả</em>, không phải bình thường.
          </div>
          {pdf.n_fields === 0 ? (
            <div className="empty">Không nhận ra chỉ số nào trong PDF này. Hãy nhập tay.</div>
          ) : (
            <details open={!last}>
            <summary>Bảng đối chiếu {pdf.n_fields} giá trị với dòng gốc trong PDF</summary>
            <table className="t">
              <thead><tr><th>Ô</th><th className="num">Giá trị</th><th>Dòng gốc trong PDF</th></tr></thead>
              <tbody>
                {Object.entries(pdf.fields).map(([k, v]) => (
                  <tr key={k}>
                    <td>{label(k)}</td>
                    <td className="num">{String(v)}</td>
                    <td><code style={{ fontSize: 11 }}>{pdf.evidence[k] ?? "–"}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
            </details>
          )}
          {pdf.notes.length > 0 && (
            <ul className="plain" style={{ color: "var(--muted)", marginTop: 8 }}>
              {pdf.notes.map((n) => <li key={n}>{n}</li>)}
            </ul>
          )}
        </div>
      )}

      {Object.entries(groups).map(([g, fs]) => (
        <details className="group" key={g} open={g !== "vitals_icu"}>
          <summary>
            {GROUP_TEXT[g] ?? g} <span style={{ color: "var(--muted)", fontWeight: 400 }}>({fs.length} trường)</span>
          </summary>
          <div className="formgrid" style={{ marginTop: 10 }}>
            {fs.map((f) => (
              <label className="f" key={f.name} title={f.name}>
                {f.label} {f.unit && <span className="u">({f.unit})</span>}
                <input type={f.dtype === "object" ? "text" : "number"} step="any"
                  style={pdf && f.name in pdf.fields ? { background: "#fff6d6" } : undefined}
                  value={values[f.name] == null ? "" : String(values[f.name])}
                  placeholder={f.valid_range ? `${f.valid_range[0]}–${f.valid_range[1]}` : "trống = không có"}
                  onChange={(e) => set(f, e.target.value)} />
              </label>
            ))}
          </div>
        </details>
      ))}
    </>
  );
}
