import { randomUUID } from "node:crypto";
import { HttpError, rateLimit, wrap } from "../middleware.js";

const emailRegex = /^\S+@\S+\.\S+$/;
const maxTextLength = 20000;

export function registerAnalysisRoutes(app, { db, scorer, auth }) {
  const limiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 60,
    message: "You are checking postings very fast. Please wait a few minutes.",
    key: (req) => (req.user ? req.user.id : req.ip),
  });

  app.post("/api/analyze", auth, limiter, wrap(async (req, res) => {
    const body = req.body || {};
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const url = typeof body.url === "string" ? body.url.trim() : "";

    if (text.length < 20) {
      throw new HttpError(400, "Paste the full job description or recruiter message (at least 20 characters).");
    }
    if (text.length > maxTextLength) {
      throw new HttpError(400, "That text is too long. Please keep it under " + maxTextLength + " characters.");
    }
    if (email && (!emailRegex.test(email) || email.length > 254)) {
      throw new HttpError(400, "That recruiter email does not look valid.");
    }
    if (url.length > 2000) {
      throw new HttpError(400, "That job link is too long.");
    }

    const result = await scorer.analyze({ text, email, url });
    const analysis = {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      text,
      email,
      url,
      ...result,
    };

    await db.saveAnalysis(req.user.id, analysis);
    res.status(201).json(analysis);
  }));

  app.get("/api/history", auth, wrap(async (req, res) => {
    const list = await db.listAnalyses(req.user.id);
    res.json(list);
  }));

  app.get("/api/analysis/:id", auth, wrap(async (req, res) => {
    const analysis = await db.getAnalysis(req.params.id, req.user.id);
    if (!analysis) {
      throw new HttpError(404, "We could not find that analysis.");
    }
    res.json(analysis);
  }));
}
