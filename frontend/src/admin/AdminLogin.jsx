import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { api, apiError } from "@/lib/api";
import { Logo } from "@/components/site/Icons";
import { useAuth } from "./auth";

export default function AdminLogin() {
  const { user, setUser } = useAuth();
  const [f, setF] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();
  if (user) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr("");
    try { const { data } = await api.post("/auth/login", f); setUser(data); nav(loc.state?.from || "/admin", { replace: true }); }
    catch (x) { setErr(apiError(x)); }
    setBusy(false);
  };

  return (
    <div className="adm-login">
      <Helmet><title>Admin login | Divya Murti</title><meta name="robots" content="noindex" /></Helmet>
      <form onSubmit={submit} className="adm-login-card" data-testid="admin-login-form">
        <div className="logo"><Logo /><div><b>Divya Murti</b><span>दिव्य मूर्ति</span></div></div>
        <h1>Admin sanctum</h1>
        <p className="lede">Sign in to manage enquiries, murtis and journal posts.</p>
        <div className="f">
          <div className="fld"><input id="ae" type="email" placeholder=" " value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required data-testid="admin-email-input" /><label htmlFor="ae">Email</label></div>
          <div className="fld"><input id="ap" type="password" placeholder=" " value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required data-testid="admin-password-input" /><label htmlFor="ap">Password</label></div>
          {err && <p className="adm-err" data-testid="admin-login-error">{err}</p>}
          <button className="btn" disabled={busy} data-testid="admin-login-submit">{busy ? "Signing in…" : "Sign in"} <span className="ar">→</span></button>
        </div>
      </form>
    </div>
  );
}
