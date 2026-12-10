import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import AuthShell from "../components/AuthShell.jsx";
import PasswordInput from "../components/PasswordInput.jsx";

function strength(p) {
  let n = 0;
  if (p.length >= 8) n++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) n++;
  if (/\d/.test(p)) n++;
  if (/[^A-Za-z0-9]/.test(p) || p.length >= 12) n++;
  return n;
}
const LABELS = ["Too short", "Weak", "Fair", "Good", "Strong"];

export default function Signup() {
  const { signup } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "", confirm: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const s = f.password ? strength(f.password) : 0;

  async function submit(e) {
    e.preventDefault();
    if (f.name.trim().length < 2) return setErr("Enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr("Enter a valid email address.");
    if (f.password.length < 8) return setErr("Password must be at least 8 characters.");
    if (f.password !== f.confirm) return setErr("Passwords do not match.");
    setErr(""); setBusy(true);
    try { await signup({ name: f.name, email: f.email, password: f.password }); nav("/", { replace: true }); }
    catch (x) { setErr(x.message); setBusy(false); }
  }

  return (
    <AuthShell>
      <h1>Create your account</h1>
      <p className="lead">Free, and it takes under a minute.</p>
      <form onSubmit={submit} className="form" noValidate>
        <label htmlFor="name">Full name</label>
        <input id="name" autoComplete="name" value={f.name} onChange={set("name")} placeholder="Your name" />
        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" value={f.email} onChange={set("email")} placeholder="you@example.com" />
        <div className="row2">
          <div>
            <label htmlFor="password">Password</label>
            <PasswordInput id="password" autoComplete="new-password" value={f.password} onChange={set("password")} placeholder="At least 8 characters" />
          </div>
          <div>
            <label htmlFor="confirm">Confirm password</label>
            <PasswordInput id="confirm" autoComplete="new-password" value={f.confirm} onChange={set("confirm")} placeholder="Repeat password" />
          </div>
        </div>
        {f.password && (
          <div className="meter" aria-live="polite">
            <div className="bars">{[1, 2, 3, 4].map((i) => <i key={i} className={i <= s ? `on l${s}` : ""} />)}</div>
            <span>{LABELS[s]}</span>
          </div>
        )}
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn block" disabled={busy}>{busy ? "Creating account..." : "Sign up"}</button>
      </form>
      <p className="auth-alt">Already have an account? <Link to="/login">Log in</Link></p>
    </AuthShell>
  );
}
