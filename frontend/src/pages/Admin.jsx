import { useEffect, useState } from "react";
import { api, isMock } from "../api.js";

const STATUS = ["new", "reviewing", "confirmed scam", "dismissed"];

export default function Admin() {
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState("");
  const [key, setKey] = useState(localStorage.getItem("adminKey") || "");
  const [model, setModel] = useState(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const loadModel = () => { if (!isMock) api.model().then(setModel).catch(() => setModel(null)); };
  const load = () => { setErr(""); api.reports().then(setRows).catch((e) => { setRows([]); setErr(e.message); }); loadModel(); };
  useEffect(load, []);

  async function retrain() {
    setBusy(true); setNote(""); setErr("");
    try {
      const r = await api.retrain();
      setNote(r.status === "retrained" ? `Model retrained (version ${r.modelVersion}).` : r.reason);
      loadModel();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  }

  async function change(id, s) {
    setRows(rows.map((r) => (r.id === id ? { ...r, status: s } : r)));
    try { await api.setStatus(id, s); } catch (e) { setErr(e.message); load(); }
  }

  return (
    <div>
      <h1>Reported scams</h1>
      <p className="lead">Review what users have reported and mark each one.</p>
      {!isMock && (
        <div className="card keybox">
          <label htmlFor="k">Admin key</label>
          <input id="k" type="password" value={key} onChange={(e) => setKey(e.target.value)} />
          <button className="btn" onClick={() => { localStorage.setItem("adminKey", key); load(); }}>Save key</button>
        </div>
      )}
      {err && <p className="error">{err}</p>}
      {!isMock && model && (
        <div className="card modelbox">
          <h2>Detection model</h2>
          {model.ml.up ? (
            <p className="muted">
              ML service running, model version {model.ml.modelVersion}. Trained on {model.ml.samples ? model.ml.samples.fake + model.ml.samples.real : "?"} postings.
              {model.metrics?.metrics?.holdout ? ` Test F1: ${(model.metrics.metrics.holdout.f1 * 100).toFixed(0)}%.` : ""}
            </p>
          ) : (
            <p className="muted">ML service is not running. Checks use the built-in fallback model.</p>
          )}
          <p className="muted">
            {model.lastRetrain ? `Last retrained ${new Date(model.lastRetrain.at).toLocaleString()} using ${model.lastRetrain.scam} confirmed scams and ${model.lastRetrain.legit} dismissed reports.` : "Not retrained from reports yet."}
            {model.autoRetrainEveryHours > 0 ? ` Automatic retraining every ${model.autoRetrainEveryHours} hours.` : ""}
          </p>
          <button className="btn" onClick={retrain} disabled={busy || !model.ml.up}>{busy ? "Retraining..." : "Retrain from approved reports"}</button>
          {note && <p className="muted">{note}</p>}
        </div>
      )}
      {!rows && <p className="muted">Loading...</p>}
      {rows && rows.length === 0 && !err && <div className="card empty"><p>No reports yet.</p></div>}
      {rows && rows.length > 0 && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Reported posting</th><th>Reason</th><th>Recruiter</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                  <td className="snip">{r.text.slice(0, 100)}{r.text.length > 100 ? "..." : ""}</td>
                  <td>{r.reason}</td>
                  <td>{r.email || "-"}</td>
                  <td><select aria-label="Report status" value={r.status} onChange={(e) => change(r.id, e.target.value)}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
