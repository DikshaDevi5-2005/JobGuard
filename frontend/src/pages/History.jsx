import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { LABEL } from "../components/Gauge.jsx";

export default function History() {
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => { api.history().then(setRows).catch((e) => setErr(e.message)); }, []);
  return (
    <div>
      <h1>Past checks</h1>
      <p className="lead">Every posting you have analyzed, newest first.</p>
      {err && <p className="error">{err}</p>}
      {!rows && !err && <p className="muted">Loading...</p>}
      {rows && rows.length === 0 && <div className="card empty"><p>You have not checked anything yet.</p><Link to="/" className="btn">Check your first posting</Link></div>}
      {rows && rows.length > 0 && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Posting</th><th>Risk</th><th>Score</th><th></th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                  <td className="snip">{r.text.slice(0, 90)}{r.text.length > 90 ? "..." : ""}</td>
                  <td><span className={`badge ${r.level}`}>{LABEL[r.level]}</span></td>
                  <td>{r.score}</td>
                  <td><Link to={`/result/${r.id}`}>View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
