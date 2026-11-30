import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "../../api";
import { ErrorBox, StatusPill } from "../../components/ui";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type R = Record<string, any>;

const DECISION: Record<string, string> = { AGREE: "Đồng ý với mô hình", DISAGREE: "Không đồng ý", NEED_INFO: "Cần thêm thông tin" };

/** Nhật ký kiểm toán: mọi lần đổi trạng thái ca review — ai, lúc nào, từ đâu sang đâu, quyết định gì. */
export default function AuditLog() {
  const [rows, setRows] = useState<R[]>([]);
  const [actor, setActor] = useState("");
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    adminApi.audit(500).then(setRows).catch((e) => setError(e.message));
  }, []);
  const shown = useMemo(() => rows.filter((r) => !actor || r.actor === actor), [rows, actor]);
  const actors = [...new Set(rows.map((r) => r.actor))].sort();

  return (
    <>
      <h1>Nhật ký kiểm toán</h1>
      <p className="sub">Bảng chỉ thêm, không sửa: mỗi lần chuyển trạng thái review ghi một dòng. Hệ thống không tự đóng ca; mọi quyết định đều có tên người duyệt.</p>
      <ErrorBox error={error} />
      <div className="row" style={{ marginBottom: 8 }}>
        <label className="f" style={{ width: 200 }}>
          Người thực hiện
          <select value={actor} onChange={(e) => setActor(e.target.value)}>
            <option value="">Tất cả ({rows.length})</option>
            {actors.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
      </div>
      <div className="card">
        {shown.length === 0 ? <div className="empty">Chưa có sự kiện nào.</div> : (
          <table className="t">
            <thead><tr><th>#</th><th>Thời điểm</th><th>Ca review</th><th>Bài</th><th>Ca</th><th>Từ</th><th>Sang</th><th>Người</th><th>Quyết định</th><th>Ghi chú</th></tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td className="num">{r.id}</td>
                  <td>{new Date(r.at).toLocaleString("vi-VN")}</td>
                  <td><Link to={`/admin/reviews?open=${r.review_id}`}>#{r.review_id}</Link></td>
                  <td>{String(r.task).toUpperCase()}</td>
                  <td><code>{r.case_id}</code></td>
                  <td>{r.old_status ? <StatusPill status={r.old_status} /> : "–"}</td>
                  <td><StatusPill status={r.new_status} /></td>
                  <td>{r.actor}</td>
                  <td>{r.decision ? DECISION[r.decision] ?? r.decision : "–"}</td>
                  <td>{r.note ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
