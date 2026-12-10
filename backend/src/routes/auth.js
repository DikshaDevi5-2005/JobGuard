import { randomUUID } from "node:crypto";
import { HttpError, rateLimit, wrap } from "../middleware.js";
import { hashPassword, signToken, verifyPassword } from "../security.js";

const emailRegex = /^\S+@\S+\.\S+$/;
let fakeHash;

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

export function registerAuthRoutes(app, { db, config, auth }) {
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    message: "Too many attempts. Please wait a few minutes and try again.",
  });

  function makeToken(user) {
    return signToken({ sub: user.id }, config.jwtSecret, config.tokenTtlSeconds);
  }

  app.post("/api/auth/signup", limiter, wrap(async (req, res) => {
    const { name, email, password } = req.body || {};

    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80) {
      throw new HttpError(400, "Enter your name.");
    }
    if (typeof email !== "string" || !emailRegex.test(email.trim()) || email.length > 254) {
      throw new HttpError(400, "Enter a valid email address.");
    }
    if (typeof password !== "string" || password.length < 8) {
      throw new HttpError(400, "Password must be at least 8 characters.");
    }
    if (password.length > 200) {
      throw new HttpError(400, "Password is too long.");
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await db.findUserByEmail(cleanEmail);
    if (existing) {
      throw new HttpError(409, "An account with this email already exists. Try logging in.");
    }

    const user = {
      id: randomUUID(),
      name: name.trim(),
      email: cleanEmail,
      passwordHash: await hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    try {
      await db.createUser(user);
    } catch (err) {
      if (err.code === 11000) {
        throw new HttpError(409, "An account with this email already exists. Try logging in.");
      }
      throw err;
    }

    res.status(201).json({ token: makeToken(user), user: publicUser(user) });
  }));

  app.post("/api/auth/login", limiter, wrap(async (req, res) => {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      throw new HttpError(400, "Enter your email and password.");
    }

    const user = await db.findUserByEmail(email.trim().toLowerCase());

    if (!fakeHash) fakeHash = await hashPassword("jobguard-dummy-password");
    const hashToCheck = user ? user.passwordHash : fakeHash;
    const passwordOk = await verifyPassword(password.slice(0, 200), hashToCheck);

    if (!user || !passwordOk) {
      throw new HttpError(401, "Incorrect email or password.");
    }

    res.json({ token: makeToken(user), user: publicUser(user) });
  }));

  app.get("/api/auth/me", auth, (req, res) => {
    res.json({ user: publicUser(req.user) });
  });
}
