import { Link } from "react-router-dom";
import { pct } from "../api";
import { useTask } from "../components/TaskContext";
import { DemoNotice, DemoPill } from "../components/ui";

const USER_FEATURES = [
  "Nhập ca (hoặc chọn ca demo) cho 3 bài toán P1 · P2 · P3",
  "Xác suất đã hiệu chuẩn + mức nguy cơ + ngưỡng cảnh báo",
  "Giải thích SHAP cho chính bệnh nhân đó",
  "Mức tin cậy: thiếu dữ liệu, ngoài khoảng, khác dữ liệu huấn luyện",
  "Ca không chắc chắn tự chuyển người duyệt",
];

const ADMIN_FEATURES = [
  "Hàng đợi review: PENDING → IN_REVIEW → REVIEWED / ESCALATED",
  "Dữ liệu & pipeline Spark: phễu cohort, chất lượng Gold, benchmark",
  "Danh mục mô hình, chỉ số CV / test, gói đang phục vụ",
  "Hiệu chuẩn, nhóm phụ, dữ liệu thiếu, drift theo thời gian",
  "Nhật ký kiểm toán và cấu hình hệ thống",
];

/** Trang vào: chọn cổng. Trạng thái mô hình lấy trực tiếp từ API. */
export default function Landing() {
  const { tasks, error } = useTask();
  return (
    <div className="landing">
      <header>
        <img src="/heart.svg" alt="" />
        <div>
          <h1>HeartGuard AI</h1>
          <div className="sub" style={{ margin: 0 }}>Dự đoán nguy cơ đáng tin cậy cho bệnh nhân suy tim · MIMIC-IV v3.1 · Nhóm 11, Big Data INT3229</div>
        </div>
      </header>
      <div className="banner" style={{ margin: "0 0 14px" }}>Research prototype – not for clinical use. Chỉ dùng ca demo đã khử định danh.</div>
      <div className="grid g2">
        <Link to="/app" className="card portal-card">
          <h2>Cổng người dùng</h2>
          <p className="sub">Nhân viên y tế: dự đoán, giải thích, kiểm tra đầu vào.</p>
          <ul className="plain">{USER_FEATURES.map((f) => <li key={f}>{f}</li>)}</ul>
          <span className="btn primary">Vào cổng người dùng →</span>
        </Link>
        <Link to="/admin" className="card portal-card">
          <h2>Cổng quản trị</h2>
          <p className="sub">Nhóm vận hành và người duyệt ca (cần khoá quản trị).</p>
          <ul className="plain">{ADMIN_FEATURES.map((f) => <li key={f}>{f}</li>)}</ul>
          <span className="btn">Vào cổng quản trị →</span>
        </Link>
      </div>
      <div className="card" style={{ marginTop: 10 }}>
        <h2>Trạng thái mô hình</h2>
        {error && <div className="err">{error}</div>}
        {tasks.some((t) => t.enabled && t.demo) && (
          <DemoNotice tasks={tasks.filter((t) => t.enabled && t.demo).map((t) => t.task.toUpperCase())} />
        )}
        <table className="t">
          <thead><tr><th>Bài</th><th>Kết cục</th><th>Mốc dự đoán</th><th>Trạng thái</th><th>Phiên bản</th><th className="num">Ngưỡng HIGH</th></tr></thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t.task}>
                <td><strong>{t.task.toUpperCase()}</strong></td>
                <td>{t.name}</td>
                <td>{t.prediction_time}</td>
                <td>{t.enabled ? <span className="pill LOW">Đang phục vụ</span> : <span className="pill gray" title={t.error ?? ""}>Chưa có gói</span>}</td>
                <td><code>{t.model_version ?? "–"}</code> {t.demo && <DemoPill />}</td>
                <td className="num">{t.thresholds ? pct(t.thresholds.medium_high) : "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
