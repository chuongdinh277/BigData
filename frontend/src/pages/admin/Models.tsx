import { useEffect, useState } from "react";
import { adminApi, num, pct } from "../../api";
import { ErrorBox, Table } from "../../components/ui";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type R = Record<string, any>;

/** Danh mục gói mô hình: mỗi gói có SHA256SUMS, chỉ số CV và test (nếu đã mở), ngưỡng; gói nào đang phục vụ. */
export default function Models() {
  const [rows, setRows] = useState<R[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    adminApi.models().then(setRows).catch((e) => setError(e.message));
  }, []);
  return (
    <>
      <h1>Danh mục mô hình</h1>
      <p className="sub">
        Gói mô hình được tạo bởi <code>ml.trust.run</code>, kiểm SHA256 khi nạp và không huấn luyện lại trong API. Đổi gói đang phục vụ: đặt{" "}
        <code>MODEL_VERSION_Px</code> trong <code>.env</code> rồi <code>make up</code>. Gói <span className="pill MEDIUM">GIẢ</span> huấn luyện trên dữ liệu tổng hợp, chỉ để demo.
      </p>
      <ErrorBox error={error} />
      <div className="card">
        {rows && rows.length === 0 && <div className="empty">Chưa có gói nào trong MODEL_DIR.</div>}
        {rows && rows.length > 0 && (
          <Table
            head={["Bài", "Phiên bản", "Dữ liệu", "Mô hình", "Hiệu chuẩn", "PR-AUC CV", "ROC-AUC CV", "PR-AUC test", "ROC-AUC test", "Brier test", "Ngưỡng HIGH", "Dung lượng", "Phục vụ"]}
            rows={rows.map((m) => [
              <strong key="t">{String(m.task).toUpperCase()}</strong>,
              <code key="v">{m.version}</code>,
              m.synthetic ? <span key="d" className="pill MEDIUM">GIẢ</span> : <span key="d" className="pill LOW">THẬT</span>,
              m.model ?? "–",
              m.calibration ?? "–",
              num(m.cv_pr_auc),
              num(m.cv_roc_auc),
              m.test_pr_auc == null ? "chưa mở" : num(m.test_pr_auc),
              num(m.test_roc_auc),
              num(m.test_brier, 4),
              m.thresholds?.medium_high != null ? pct(m.thresholds.medium_high) : "–",
              `${num(m.size_mb, 1)} MB`,
              m.serving ? <span key="s" className="pill LOW">ĐANG PHỤC VỤ</span> : <span key="s" className="pill gray">–</span>,
            ])}
          />
        )}
      </div>
      {rows && rows.length > 0 && (
        <div className="card" style={{ marginTop: 10 }}>
          <h2>Thành phần của gói</h2>
          <Table head={["Bài", "Phiên bản", "File"]} rows={rows.map((m) => [String(m.task).toUpperCase(), <code key="v">{m.version}</code>, <code key="f">{(m.files ?? []).join(" · ")}</code>])} />
        </div>
      )}
    </>
  );
}
