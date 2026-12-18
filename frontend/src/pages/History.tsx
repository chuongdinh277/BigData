import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, pct, PredictionRow, Task } from "../api";
import { useTask } from "../components/TaskContext";
import { ErrorBox, RiskPill } from "../components/ui";

// Tên kết cục thật theo bài toán (nhãn 1)
const EVENT: Record<Task, string> = { p1: "Tử vong", p2: "Tái nhập", p3: "Tử vong 90 ngày" };

/** Lịch sử dự đoán (cổng người dùng): mọi dự đoán đều truy vết được về phiên bản mô hình và thời điểm.
 * Cột Kết cục: ghi điều đã xảy ra thật (cần khoá quản trị khi bật) để giám sát drift mô hình. */
export default function History() {
  const { setLast } = useTask();
  const nav = useNavigate();
  const [rows, setRows] = useState<PredictionRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api.predictions().then(setRows).catch((e) => setError(e.message));
  }, []);

  const record = async (r: PredictionRow, label: 0 | 1) => {
    try {
      await api.setOutcome(r.id, label, "giao-dien");
      setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, outcome: label } : x)));
    } catch (e) {
      setError(`Ghi kết cục #${r.id}: ${(e as Error).message}`);
    }
  };

  const open = async (id: number) => {
    const p = await api.prediction(id);
    setLast({ ...p.result, prediction_id: p.id, case_id: p.case_id, task: p.task });
    nav("/app/explain");
  };

  return (
    <>
      <h1>Lịch sử dự đoán</h1>
      <p className="sub">Mỗi dự đoán lưu kèm phiên bản mô hình, thời điểm và đầu vào (chỉ ca demo đã khử định danh). Bấm một dòng để xem lại giải thích. Khi biết kết cục thật (P1 lúc ra viện, P2 sau 30 ngày, P3 sau 90 ngày), ghi ở cột Kết cục để trang Giám sát drift đo được drift mô hình.</p>
      <ErrorBox error={error} />
      <div className="card">
        {rows.length === 0 ? <div className="empty">Chưa có dự đoán nào.</div> : (
          <table className="t">
            <thead><tr><th>#</th><th>Thời điểm</th><th>Bài</th><th>Ca</th><th>Nguy cơ</th><th className="num">Xác suất</th><th>Review</th><th>Kết cục</th><th>Mô hình</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="click" onClick={() => open(r.id)}>
                  <td>{r.id}</td>
                  <td>{new Date(r.created_at).toLocaleString("vi-VN")}</td>
                  <td>{r.task.toUpperCase()}</td>
                  <td><code>{r.case_id}</code></td>
                  <td><RiskPill level={r.risk_level} /></td>
                  <td className="num">{pct(r.calibrated_probability)}</td>
                  <td>{r.review_flag ? <span className="pill HIGH">Có</span> : <span className="pill gray">Không</span>}</td>
                  <td onClick={(e) => e.stopPropagation()} style={{ whiteSpace: "nowrap" }}>
                    {([1, 0] as const).map((v) => (
                      <button key={v} className={`btn${r.outcome === v ? " primary" : ""}`} style={{ padding: "1px 6px", marginRight: 4 }}
                        title={r.outcome === v ? "Đã ghi" : "Ghi kết cục thật"} onClick={() => record(r, v)}>
                        {v === 1 ? EVENT[r.task] : "Không"}
                      </button>
                    ))}
                  </td>
                  <td><code style={{ fontSize: 11 }}>{r.model_version}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
