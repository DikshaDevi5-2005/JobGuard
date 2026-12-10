const BASE = import.meta.env.VITE_API_URL || "";
export const isMock = !BASE;

export const levelOf = (s) => (s < 34 ? "low" : s < 67 ? "medium" : "high");

async function req(path, opts = {}) {
  const res = await fetch(BASE + path, {
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": localStorage.getItem("adminKey") || "",
      ...(localStorage.getItem("jg_token") ? { Authorization: `Bearer ${localStorage.getItem("jg_token")}` } : {}),
    },
    ...opts,
  });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error(e.message || `Request failed (${res.status})`);
  }
  return res.json();
}

const load = (k) => JSON.parse(localStorage.getItem(k) || "[]");
const store = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const RULES = [
  { title: "Asks for a fee", severity: "high", weight: 30, re: /(registration|training|security|processing|application|refundable)\s+(fee|deposit|charge)|pay\s+(a\s+)?(fee|deposit)|\bdeposit\b/gi,
    detail: "Real employers do not charge you to apply, train or start work.", tip: "Never pay money to get a job. Stop replying if a fee is requested." },
  { title: "Asks for bank or ID details", severity: "high", weight: 30, re: /bank (account|details)|aadhaar|passport|pan card|ssn|id proof|credit card|otp/gi,
    detail: "Sensitive details are only needed after a signed offer, through official HR channels.", tip: "Do not share bank, ID or OTP details before you have verified the company." },
  { title: "Unrealistic pay promise", severity: "medium", weight: 20, re: /earn\s+(up to\s+)?[$\u20b9]?\s?\d[\d,]*\s*(\/|per)\s*(day|week|hour)|guaranteed (income|salary)|[$\u20b9]\s?\d{2,3},?\d{3}\s*(per|\/)\s*week/gi,
    detail: "Very high pay for little work is a classic scam hook.", tip: "Compare the pay with similar roles on trusted job sites." },
  { title: "No experience, work from home", severity: "medium", weight: 15, re: /no experience( needed| required)?|work from home|work from anywhere|part[- ]time from home/gi,
    detail: "Remote roles with no requirements are often used to attract many victims.", tip: "Look for a clear role, skills list and interview process." },
  { title: "Urgent or pressuring language", severity: "medium", weight: 15, re: /urgent(ly)?|apply (now|immediately)|limited (seats|slots)|hurry|last chance|within 24 hours/gi,
    detail: "Pressure stops you from checking details.", tip: "Take your time. Genuine recruiters will wait while you verify." },
  { title: "Chat-app-only contact", severity: "medium", weight: 15, re: /whatsapp|telegram|signal app|text us on/gi,
    detail: "Scammers move conversations to private chat apps to avoid detection.", tip: "Ask for an interview on official email or a video call." },
  { title: "Personal email address", severity: "medium", weight: 15, re: /[\w.+-]+@(gmail|yahoo|outlook|hotmail|rediffmail)\.\w+/gi,
    detail: "Companies normally recruit from their own domain.", tip: "Check that the sender's email matches the company website." },
];

function mockAnalyze({ text, url, email }) {
  const full = [text, email, url].filter(Boolean).join("\n");
  const warnings = [];
  RULES.forEach((r) => {
    const m = [...new Set((full.match(r.re) || []).map((x) => x.trim()))];
    if (m.length) warnings.push({ title: r.title, severity: r.severity, detail: r.detail, tip: r.tip, weight: r.weight, matches: m });
  });
  if (!/(company|pvt|ltd|inc|llc|corp|www\.|https?:)/i.test(text))
    warnings.push({ title: "No company details", severity: "medium", weight: 15, matches: [],
      detail: "The posting does not name a company or website.", tip: "Search for the company and confirm it really is hiring." });
  if (text.trim().split(/\s+/).length < 25)
    warnings.push({ title: "Vague or very short description", severity: "low", weight: 10, matches: [],
      detail: "Responsibilities are unclear or missing.", tip: "Ask for a written job description before continuing." });
  const ruleScore = Math.min(100, warnings.reduce((a, w) => a + w.weight, 0));
  const mlScore = Math.max(0, Math.min(100, Math.round(ruleScore * 0.85 + (text.length % 11))));
  const score = Math.round(ruleScore * 0.6 + mlScore * 0.4);
  const recommendations = warnings.length
    ? [...new Set(warnings.map((w) => w.tip))]
    : ["No major warning signs found. Still confirm the company on its official website before sharing personal details."];
  return { id: crypto.randomUUID(), createdAt: new Date().toISOString(), text, url, email, score, level: levelOf(score), ruleScore, mlScore, warnings, recommendations };
}

const emailKey = (e) => e.trim().toLowerCase();
async function hash(pw) {
  try {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("jobguard:" + pw));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch { return btoa(pw); }
}
const safeUser = (u) => ({ id: u.id, name: u.name, email: u.email });

export const api = {
  async signup({ name, email, password }) {
    if (!isMock) return req("/api/auth/signup", { method: "POST", body: JSON.stringify({ name, email, password }) });
    await wait(700);
    const users = load("jg_users");
    if (users.some((u) => u.email === emailKey(email))) throw new Error("An account with this email already exists. Try logging in.");
    const u = { id: crypto.randomUUID(), name: name.trim(), email: emailKey(email), pw: await hash(password) };
    store("jg_users", [...users, u]);
    return { token: "demo-" + u.id, user: safeUser(u) };
  },
  async login({ email, password }) {
    if (!isMock) return req("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    await wait(700);
    const u = load("jg_users").find((x) => x.email === emailKey(email));
    if (!u || u.pw !== (await hash(password))) throw new Error("Incorrect email or password.");
    return { token: "demo-" + u.id, user: safeUser(u) };
  },
  async me() {
    if (!isMock) return req("/api/auth/me");
    const id = (localStorage.getItem("jg_token") || "").replace("demo-", "");
    const u = load("jg_users").find((x) => x.id === id);
    if (!u) throw new Error("Session expired.");
    return { user: safeUser(u) };
  },

  async analyze(body) {
    if (!isMock) return req("/api/analyze", { method: "POST", body: JSON.stringify(body) });
    await wait(900);
    const a = mockAnalyze(body);
    store("jg_history", [a, ...load("jg_history")]);
    return a;
  },
  async history() {
    if (!isMock) return req("/api/history");
    await wait(300);
    return load("jg_history");
  },
  async get(id) {
    if (!isMock) return req(`/api/analysis/${id}`);
    const a = load("jg_history").find((x) => x.id === id);
    if (!a) throw new Error("We could not find that analysis.");
    return a;
  },
  async report(body) {
    if (!isMock) return req("/api/report", { method: "POST", body: JSON.stringify(body) });
    await wait(600);
    store("jg_reports", [{ id: crypto.randomUUID(), status: "new", createdAt: new Date().toISOString(), ...body }, ...load("jg_reports")]);
    return { ok: true };
  },
  async reports() {
    if (!isMock) return req("/api/admin/reports");
    await wait(300);
    return load("jg_reports");
  },
  async model() { return req("/api/admin/model"); },
  async retrain(force = false) { return req("/api/admin/retrain", { method: "POST", body: JSON.stringify({ force }) }); },
  async setStatus(id, status) {
    if (!isMock) return req(`/api/admin/reports/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    store("jg_reports", load("jg_reports").map((r) => (r.id === id ? { ...r, status } : r)));
    return { ok: true };
  },
};
