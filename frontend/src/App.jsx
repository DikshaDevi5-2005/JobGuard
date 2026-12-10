import { NavLink, Route, Routes } from "react-router-dom";
import Analyze from "./pages/Analyze.jsx";
import Result from "./pages/Result.jsx";
import History from "./pages/History.jsx";
import Report from "./pages/Report.jsx";
import Admin from "./pages/Admin.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Brand from "./components/Brand.jsx";
import { GuestOnly, RequireAuth, useAuth } from "./auth.jsx";
import { isMock } from "./api.js";

const links = [
  ["/", "Check a posting"],
  ["/history", "Past checks"],
  ["/report", "Report a scam"],
  ["/admin", "Admin"],
];

function Dashboard() {
  const { user, logout } = useAuth();
  const initial = (user?.name || user?.email || "?").trim()[0].toUpperCase();
  return (
    <div className="shell">
      <aside className="side">
        <Brand />
        <nav>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => (isActive ? "on" : "")}>{label}</NavLink>
          ))}
        </nav>
        <div className="me">
          <div className="avatar" aria-hidden="true">{initial}</div>
          <div className="me-text"><b>{user?.name}</b><span>{user?.email}</span></div>
          <button className="logout" onClick={logout}>Log out</button>
        </div>
        <p className="side-note">A risk estimate, not a verdict. Always verify a company yourself.</p>
      </aside>
      <main className="main">
        {isMock && <div className="demo">Demo mode: results and accounts are saved in this browser only.</div>}
        <Routes>
          <Route path="/" element={<Analyze />} />
          <Route path="/result/:id" element={<Result />} />
          <Route path="/history" element={<History />} />
          <Route path="/report" element={<Report />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/signup" element={<GuestOnly><Signup /></GuestOnly>} />
      <Route path="/*" element={<RequireAuth><Dashboard /></RequireAuth>} />
    </Routes>
  );
}
