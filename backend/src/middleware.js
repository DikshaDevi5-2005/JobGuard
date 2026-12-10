import { verifyToken } from "./security.js";

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function wrap(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

export function cors({ origins, isProd }) {
  const localhostRegex = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

  function isAllowed(origin) {
    if (origins.includes("*") || origins.includes(origin)) return true;
    return !isProd && localhostRegex.test(origin);
  }

  return (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && isAllowed(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, x-admin-key");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, OPTIONS");
      res.setHeader("Access-Control-Max-Age", "600");
    }
    if (req.method === "OPTIONS") {
      return res.status(204).end();
    }
    next();
  };
}

export function securityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Cache-Control", "no-store");
  next();
}

export function rateLimit({ windowMs, max, message, key }) {
  const visitors = new Map();

  setInterval(() => {
    const now = Date.now();
    for (const [id, info] of visitors) {
      if (info.resetAt <= now) visitors.delete(id);
    }
  }, windowMs).unref();

  return (req, res, next) => {
    const id = key ? key(req) : req.ip;
    const now = Date.now();
    let info = visitors.get(id);

    if (!info || info.resetAt <= now) {
      info = { count: 0, resetAt: now + windowMs };
      visitors.set(id, info);
    }

    info.count++;
    if (info.count > max) {
      const waitSeconds = Math.ceil((info.resetAt - now) / 1000);
      res.setHeader("Retry-After", String(waitSeconds));
      return res.status(429).json({ message });
    }
    next();
  };
}

export function requireAuth({ db, jwtSecret }) {
  return wrap(async (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    const payload = verifyToken(token, jwtSecret);

    let user = null;
    if (payload) user = await db.findUserById(payload.sub);

    if (!user) {
      return res.status(401).json({ message: "Session expired. Please log in again." });
    }
    req.user = user;
    next();
  });
}

export function notFound(req, res) {
  res.status(404).json({ message: "Route not found." });
}

export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body is not valid JSON." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "Request is too large." });
  }
  console.error("[error]", err);
  res.status(500).json({ message: "Something went wrong on the server." });
}
