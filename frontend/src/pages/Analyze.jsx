import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";

const SAMPLE = `URGENT hiring! Work from home, no experience required. Earn up to $500 per day just by typing. Pay a small refundable registration fee of $50 to start. Send your bank account details and ID proof to hr.jobs2024@gmail.com. Message us on WhatsApp now, limited seats!`;
const CHECKS = ["Fees for applying or training", "Requests for bank or ID details", "Unrealistic pay promises", "Pressure and urgency", "Personal email or chat-app-only contact", "Missing company details", "Unclear job responsibilities"];

export default function Analyze() {
  const nav = useNavigate();
  const [f, setF] = useState({ text: "", email: "", url: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (f.text.trim().length < 20) return setErr("Paste the full job description or recruiter message (at least 20 characters).");
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) return setErr("That recruiter email does not look valid.");
    setErr(""); setBusy(true);
    try { const r = await api.analyze(f); nav(`/result/${r.id}`); }
    catch (x) { setErr(x.message); setBusy(false); }
  }

  return (
    <div className="analyze">
      <section>
        <h1>Is this job real?<br />Check it before you reply.</h1>
        <p className="lead">Paste a job post or recruiter message. You will get a risk level, the exact phrases that raised flags, and what to do next.</p>
        <form onSubmit={submit} className="card form">
          <label htmlFor="text">Job description or message</label>
          <textarea id="text" rows="9" value={f.text} onChange={set("text")} placeholder="Paste the posting or the recruiter's message here" />
          <div className="row2">
            <div><label htmlFor="email">Recruiter email <span className="opt">optional</span></label>
              <input id="email" type="text" value={f.email} onChange={set("email")} placeholder="name@company.com" /></div>
            <div><label htmlFor="url">Job link <span className="opt">optional</span></label>
              <input id="url" type="text" value={f.url} onChange={set("url")} placeholder="https://" /></div>
          </div>
          {err && <p className="error" role="alert">{err}</p>}
          <div className="actions">
            <button className="btn" disabled={busy}>{busy ? "Analyzing..." : "Analyze posting"}</button>
            <button type="button" className="btn ghost" onClick={() => setF({ ...f, text: SAMPLE })}>Fill with a sample scam</button>
          </div>
        </form>
      </section>
      <aside className="card checks">
        <h2>What we check</h2>
        <ul>{CHECKS.map((c) => <li key={c}>{c}</li>)}</ul>
        <p className="fine">Your score combines scam-rule checks (60%) with a trained text model (40%).</p>
      </aside>
    </div>
  );
}
