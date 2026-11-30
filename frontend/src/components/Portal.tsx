import { FormEvent, ReactNode, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { adminApi, adminToken, ApiError } from "../api";

type Portal = "user" | "admin";

const TITLE: Record<Portal, string> = { user: "Cổng người dùng", admin: "Cổng quản trị" };

/** Khung chung của hai cổng: thanh bên riêng, banner cảnh báo nguyên mẫu, nút chuyển cổng. */
export function PortalLayout({ portal, nav }: { portal: Portal; nav: { to: string; label: string }[] }) {
  const navigate = useNavigate();
  const logout = () => {
    adminToken.set(null);
    navigate("/");
  };
  return (
    <div className={`layout ${portal}`}>
      <aside className="sidebar">
        <Link to="/" className="brand">
          <img src="/heart.svg" alt="" />
          <div>
            HeartGuard AI
            <small>{TITLE[portal]}</small>
          </div>
        </Link>
        <nav className="nav">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === "/admin"}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="foot">
          {portal === "admin" ? (
            <>
              <Link to="/app">→ Sang cổng người dùng</Link>
              <br />
              <button className="linkbtn" onClick={logout}>Thoát cổng quản trị</button>
            </>
          ) : (
            <Link to="/admin">→ Sang cổng quản trị</Link>
          )}
          <br />
          <br />
          Nhóm 11 · Big Data · MIMIC-IV v3.1
          <br />
          Nguyên mẫu nghiên cứu, không dùng cho quyết định lâm sàng.
        </div>
      </aside>
      <main className="main">
        <div className="banner">Research prototype – not for clinical use. Chỉ dùng ca demo đã khử định danh.</div>
        <Outlet />
      </main>
    </div>
  );
}

/** Chặn cổng quản trị: hỏi máy chủ khoá có hợp lệ không (máy chủ không bật khoá thì vào thẳng). */
export function AdminGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<"checking" | "ok" | "login">("checking");
  const [authOn, setAuthOn] = useState(true);
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const check = () =>
    adminApi
      .whoami()
      .then((w) => {
        setAuthOn(w.auth_enabled);
        setState("ok");
      })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) {
          if (adminToken.get()) setError("Khoá không đúng.");
          adminToken.set(null);
          setState("login");
        } else {
          setError(`Không kết nối được API: ${e.message}`);
          setState("login");
        }
      });

  useEffect(() => {
    check();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    adminToken.set(input.trim());
    setState("checking");
    check();
  };

  if (state === "checking") return <div className="center-page"><div className="sub">Đang kiểm tra quyền quản trị…</div></div>;
  if (state === "login")
    return (
      <div className="center-page">
        <form className="card login" onSubmit={submit}>
          <h2>Cổng quản trị · HeartGuard AI</h2>
          <p className="sub">Dành cho nhóm vận hành và người duyệt ca. Nhập khoá quản trị (biến <code>ADMIN_TOKEN</code> trên máy chủ).</p>
          <input type="password" autoFocus value={input} onChange={(e) => setInput(e.target.value)} placeholder="Khoá quản trị" />
          {error && <div className="err" style={{ marginTop: 8 }}>{error}</div>}
          <div className="row" style={{ marginTop: 10 }}>
            <Link to="/">← Quay lại</Link>
            <span className="spacer" />
            <button className="btn primary" disabled={!input.trim()}>Vào cổng quản trị</button>
          </div>
        </form>
      </div>
    );
  return (
    <>
      {!authOn && <div className="warnbar">Máy chủ chưa đặt ADMIN_TOKEN: cổng quản trị đang mở cho mọi người (chỉ chấp nhận khi chạy trên máy cá nhân).</div>}
      {children}
    </>
  );
}
