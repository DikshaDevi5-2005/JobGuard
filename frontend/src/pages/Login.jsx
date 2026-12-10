import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import AuthShell from "../components/AuthShell.jsx";
import PasswordInput from "../components/PasswordInput.jsx";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const from = useLocation().state?.from || "/";
  const [f, setF] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr("Enter a valid email address.");
    if (!f.password) return setErr("Enter your password.");
    setErr(""); setBusy(true);
    try { await login(f); nav(from, { replace: true }); }
    catch (x) { setErr(x.message); setBusy(false); }
  }

  return (
    <AuthShell>
      <h1>Welcome back</h1>
      <p className="lead">Log in to check postings and see your past results.</p>
      <form onSubmit={submit} className="form" noValidate>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" value={f.email} onChange={set("email")} placeholder="you@example.com" />
        <label htmlFor="password">Password</label>
        <PasswordInput id="password" autoComplete="current-password" value={f.password} onChange={set("password")} placeholder="Your password" />
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn block" disabled={busy}>{busy ? "Logging in..." : "Log in"}</button>
      </form>
      <p className="auth-alt">New to JobGuard? <Link to="/signup">Create an account</Link></p>
    </AuthShell>
  );
}
