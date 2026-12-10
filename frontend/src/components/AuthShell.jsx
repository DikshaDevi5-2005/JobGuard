import Brand from "./Brand.jsx";

const POINTS = [
  ["Spot fake offers", "See the exact phrases that raised red flags."],
  ["Know your risk", "A clear score from rules plus a trained text model."],
  ["Keep your history", "Every check is saved to your account."],
];

export default function AuthShell({ children }) {
  return (
    <div className="auth">
      <aside className="auth-side">
        <Brand />
        <div className="auth-pitch">
          <h2>Stop job scams<br />before they start.</h2>
          <p>Paste any job post or recruiter message and get a risk level in seconds.</p>
          <ul>
            {POINTS.map(([t, d]) => (
              <li key={t}><span className="tick" aria-hidden="true" /><div><b>{t}</b><span>{d}</span></div></li>
            ))}
          </ul>
        </div>
        <p className="side-note">A risk estimate, not a verdict. Always verify a company yourself.</p>
      </aside>
      <main className="auth-main">
        <div className="auth-brand-mobile"><Brand /></div>
        <div className="card auth-card">{children}</div>
      </main>
    </div>
  );
}
