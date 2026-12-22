import { Navigate, Route, Routes } from "react-router-dom";
import { TaskProvider } from "./components/TaskContext";
import { AdminGate, PortalLayout } from "./components/Portal";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Predict from "./pages/Predict";
import Explain from "./pages/Explain";
import ReviewQueue from "./pages/ReviewQueue";
import InputCheck from "./pages/InputCheck";
import Evaluation from "./pages/Evaluation";
import Drift from "./pages/Drift";
import History from "./pages/History";
import Worklist from "./pages/Worklist";
import DataPipeline from "./pages/admin/DataPipeline";
import DataQuality from "./pages/admin/DataQuality";
import Models from "./pages/admin/Models";
import AuditLog from "./pages/admin/AuditLog";
import SystemPage from "./pages/admin/SystemPage";

export const USER_NAV = [
  { to: "/app/worklist", label: "Danh sách ưu tiên" },
  { to: "/app/predict", label: "Dự đoán một ca" },
  { to: "/app/explain", label: "Giải thích" },
  { to: "/app/input-check", label: "Kiểm tra đầu vào" },
  { to: "/app/history", label: "Lịch sử dự đoán" },
];

export const ADMIN_NAV = [
  { to: "/admin", label: "Tổng quan" },
  { to: "/admin/reviews", label: "Hàng đợi review" },
  { to: "/admin/data", label: "Dữ liệu & pipeline" },
  { to: "/admin/observability", label: "Giám sát dữ liệu" },
  { to: "/admin/models", label: "Danh mục mô hình" },
  { to: "/admin/evaluation", label: "Đánh giá mô hình" },
  { to: "/admin/drift", label: "Giám sát drift" },
  { to: "/admin/audit", label: "Nhật ký kiểm toán" },
  { to: "/admin/system", label: "Hệ thống" },
];

export default function App() {
  return (
    <TaskProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/app" element={<PortalLayout portal="user" nav={USER_NAV} />}>
          <Route index element={<Navigate to="predict" replace />} />
          <Route path="worklist" element={<Worklist />} />
          <Route path="predict" element={<Predict />} />
          <Route path="explain" element={<Explain />} />
          <Route path="input-check" element={<InputCheck />} />
          <Route path="history" element={<History />} />
        </Route>
        <Route path="/admin" element={<AdminGate><PortalLayout portal="admin" nav={ADMIN_NAV} /></AdminGate>}>
          <Route index element={<Dashboard />} />
          <Route path="reviews" element={<ReviewQueue />} />
          <Route path="data" element={<DataPipeline />} />
          <Route path="observability" element={<DataQuality />} />
          <Route path="models" element={<Models />} />
          <Route path="evaluation" element={<Evaluation />} />
          <Route path="drift" element={<Drift />} />
          <Route path="audit" element={<AuditLog />} />
          <Route path="system" element={<SystemPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </TaskProvider>
  );
}
