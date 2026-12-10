import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api } from "../api.js";

export default function Report() {
  const pre = useLocation().state || {};
  const [f, setF] = useState({ text: pre.text || "", email: pre.email || "", url: pre.url || "", reason: "Asked for money" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (f.text.trim().length < 10) return setErr("Describe or paste the posting you are reporting.");
    setErr(""); setBusy(true);
    try { await api.report(f); setDone(true); } catch (x) { setErr(x.message); } finally { setBusy(false); }
  }

  if (done) return <div className="card empty"><h1>Report sent</h1><p>Thank you. An admin will review it.</p><Link to="/" className="btn">Check another posting</Link></div>;
  return (
    <div className="narrow">
      <h1>Report a scam</h1>
      <p className="lead">Reports help us warn other job seekers.</p>
      <form className="card form" onSubmit={submit}>
        <label htmlFor="rt">Posting or message</label>
        <textarea id="rt" rows="6" value={f.text} onChange={set("text")} />
        <div className="row2">
          <div><label htmlFor="re">Recruiter email</label><input id="re" value={f.email} onChange={set("email")} /></div>
          <div><label htmlFor="ru">Job link</label><input id="ru" value={f.url} onChange={set("url")} /></div>
        </div>
        <label htmlFor="rr">What went wrong?</label>
        <select id="rr" value={f.reason} onChange={set("reason")}>
          {["Asked for money", "Asked for bank or ID details", "Fake company", "Fake salary promise", "Other"].map((o) => <option key={o}>{o}</option>)}
        </select>
        {err && <p className="error" role="alert">{err}</p>}
        <div className="actions"><button className="btn danger" disabled={busy}>{busy ? "Sending..." : "Send report"}</button></div>
      </form>
    </div>
  );
}
