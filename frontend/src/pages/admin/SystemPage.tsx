import { useEffect, useState } from "react";
import { adminApi, pct } from "../../api";
import { ErrorBox, Kpis, RiskPill, StatusPill, Table } from "../../components/ui";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type R = Record<string, any>;

/** Hệ thống: mô hình đã nạp, lỗi nạp, khối lượng dự đoán, tỷ lệ gắn cờ, cấu hình đang chạy (không có bí mật). */
export default function SystemPage() {
  const [s, setS] = useState<R | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    adminApi.system().then(setS).catch((e) => setError(e.message));
  }, []);
  if (!s) return <><h1>Hệ thống</h1><ErrorBox error={error} /></>;

  const preds: R[] = s.predictions ?? [];
  const total = preds.reduce((a, p) => a + p.n, 0);
  const reviews: Record<string, number> = s.reviews ?? {};
  const errors = Object.entries((s.model_errors ?? {}) as Record<string, string>);

  return (
    <>
      <h1>Hệ thống</h1>
      <p className="sub">Sức khỏe và khối lượng của API. Mật khẩu cơ sở dữ liệu và khoá quản trị không bao giờ hiển thị.</p>
      <ErrorBox error={error} />
      <div style={{ marginBottom: 10 }}>
        <Kpis items={[
          { k: "Mô hình đã nạp", v: Object.keys(s.models_loaded ?? {}).length, h: Object.keys(s.models_loaded ?? {}).join(", ").toUpperCase() || "không có" },
          { k: "Lỗi nạp", v: errors.length },
          { k: "Tổng dự đoán", v: total.toLocaleString("en-US") },
          { k: "Ca review đang mở", v: (reviews.PENDING ?? 0) + (reviews.IN_REVIEW ?? 0) },
          { k: "Ca review đã đóng", v: (reviews.REVIEWED ?? 0) + (reviews.ESCALATED ?? 0) },
        ]} />
      </div>
      <div className="grid g2" style={{ marginBottom: 10 }}>
        <div className="card">
          <h2>Mô hình đang phục vụ</h2>
          <Table head={["Bài", "Phiên bản"]} rows={Object.entries((s.models_loaded ?? {}) as Record<string, string>).map(([t, v]) => [t.toUpperCase(), <code key="v">{v}</code>])} />
          {errors.length > 0 && (
            <>
              <h3>Bài toán chưa bật</h3>
              <Table head={["Bài", "Lý do"]} rows={errors.map(([t, e]) => [t.toUpperCase(), e])} />
            </>
          )}
        </div>
        <div className="card">
          <h2>Cấu hình đang chạy</h2>
          <Table head={["Khoá", "Giá trị"]} rows={Object.entries((s.config ?? {}) as R).map(([k, v]) => [<code key="k">{k}</code>, <code key="v">{Array.isArray(v) ? v.join(", ") : String(v)}</code>])} />
        </div>
      </div>
      <div className="grid g2">
        <div className="card">
          <h2>Dự đoán theo bài và mức nguy cơ</h2>
          <Table head={["Bài", "Mức nguy cơ", "Số ca", "Tỷ lệ trong bài"]}
            rows={preds.map((p) => {
              const inTask = preds.filter((x) => x.task === p.task).reduce((a, x) => a + x.n, 0);
              return [p.task.toUpperCase(), <RiskPill key="r" level={p.risk_level} />, p.n.toLocaleString("en-US"), pct(p.n / inTask)];
            })} />
        </div>
        <div className="card">
          <h2>Tỷ lệ gắn cờ review</h2>
          <Table head={["Bài", "Gắn cờ", "Tổng", "Tỷ lệ"]} rows={(s.flag_rate ?? []).map((f: R) => [f.task.toUpperCase(), f.flagged, f.n, pct(f.rate)])} />
          <h3>Trạng thái hàng đợi</h3>
          <Table head={["Trạng thái", "Số ca"]} rows={Object.entries(reviews).map(([k, v]) => [<StatusPill key="s" status={k} />, v])} />
        </div>
      </div>
    </>
  );
}
