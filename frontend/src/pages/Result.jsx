import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import Gauge from "../components/Gauge.jsx";

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function Highlighted({ text, warnings }) {
  const hits = warnings.flatMap((w) => (w.matches || []).map((m) => ({ m, sev: w.severity })));
  if (!hits.length) return <p className="posting">{text}</p>;
  const re = new RegExp(`(${hits.map((h) => esc(h.m)).join("|")})`, "gi");
  return (
    <p className="posting">
      {text.split(re).map((part, i) => {
        const h = hits.find((x) => x.m.toLowerCase() === part.toLowerCase());
        return h ? <mark key={i} className={h.sev}>{part}</mark> : part;
      })}
    </p>
  );
}

export default function Result() {
  const { id } = useParams();
  const [a, setA] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => { api.get(id).then(setA).catch((e) => setErr(e.message)); }, [id]);

  if (err) return <div className="card"><p className="error">{err}</p><Link to="/" className="btn">Check another posting</Link></div>;
  if (!a) return <p className="muted">Loading result...</p>;

  return (
    <div className="result">
      <div className="card hero-result">
        <Gauge score={a.score} level={a.level} />
        <div className="hero-copy">
          <h1>{a.level === "high" ? "Do not reply or send money." : a.level === "medium" ? "Be careful. Verify before you go further." : "Looks fairly safe, but stay alert."}</h1>
          <p className="lead">{a.warnings.length} warning sign{a.warnings.length === 1 ? "" : "s"} found. This is an estimate, not proof that the posting is fake or genuine.</p>
          <div className="split">
            <div><b>{a.ruleScore}</b><span>Scam-rule score (60%)</span></div>
            <div><b>{a.mlScore}</b><span>Text-model score (40%)</span></div>
          </div>
        </div>
      </div>

      <div className="two">
        <section className="card">
          <h2>Warning signs</h2>
          {a.warnings.length === 0 && <p className="muted">No warning signs were detected.</p>}
          <ul className="flags">
            {a.warnings.map((w) => (
              <li key={w.title} className={w.severity}>
                <b>{w.title}</b>
                <p>{w.detail}</p>
                {w.matches?.length > 0 && <small>Found: {w.matches.join(", ")}</small>}
              </li>
            ))}
          </ul>
        </section>
        <section className="card">
          <h2>What to do</h2>
          <ul className="tips">{a.recommendations.map((r) => <li key={r}>{r}</li>)}</ul>
          <div className="actions">
            <Link to="/report" state={{ text: a.text, email: a.email, url: a.url }} className="btn danger">Report this posting</Link>
            <Link to="/" className="btn ghost">Check another</Link>
          </div>
        </section>
      </div>

      <section className="card">
        <h2>Your posting, with flagged phrases marked</h2>
        <Highlighted text={a.text} warnings={a.warnings} />
      </section>
    </div>
  );
}
