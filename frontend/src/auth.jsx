import { createContext, useContext, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { api } from "./api.js";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("jg_user")); } catch { return null; }
  });
  const [checking, setChecking] = useState(!!localStorage.getItem("jg_token"));

  useEffect(() => {
    if (!localStorage.getItem("jg_token")) return;
    api.me().then((r) => setUser(r.user)).catch(() => clear()).finally(() => setChecking(false));
  }, []);

  function clear() {
    localStorage.removeItem("jg_token"); localStorage.removeItem("jg_user"); setUser(null);
  }
  function start({ token, user }) {
    localStorage.setItem("jg_token", token); localStorage.setItem("jg_user", JSON.stringify(user)); setUser(user);
  }
  const login = async (d) => start(await api.login(d));
  const signup = async (d) => start(await api.signup(d));

  return <Ctx.Provider value={{ user, checking, login, signup, logout: clear }}>{children}</Ctx.Provider>;
}

export function RequireAuth({ children }) {
  const { user, checking } = useAuth();
  const loc = useLocation();
  if (checking) return <div className="boot" aria-busy="true">Loading...</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  return children;
}

export function GuestOnly({ children }) {
  const { user } = useAuth();
  return user ? <Navigate to="/" replace /> : children;
}
