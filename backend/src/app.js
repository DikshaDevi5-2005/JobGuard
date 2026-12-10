import express from "express";
import { cors, errorHandler, notFound, requireAuth, securityHeaders, wrap } from "./middleware.js";
import { registerAnalysisRoutes } from "./routes/analysis.js";
import { registerAuthRoutes } from "./routes/auth.js";

export function createApp({ db, config, scorer }) {
  const app = express();
  app.disable("x-powered-by");
  if (config.trustProxy) app.set("trust proxy", 1);

  app.use(cors({ origins: config.origins, isProd: config.isProd }));
  app.use(securityHeaders);
  app.use(express.json({ limit: "200kb" }));

  const auth = requireAuth({ db, jwtSecret: config.jwtSecret });
  const deps = { db, config, scorer, auth };

  app.get("/api/health", wrap(async (req, res) => {
    const dbOk = await db.ping().catch(() => false);
    res.json({ ok: dbOk });
  }));

  registerAuthRoutes(app, deps);
  registerAnalysisRoutes(app, deps);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
