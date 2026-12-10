import { randomBytes } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootFolder = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function loadConfig(overrides = {}) {
  try {
    process.loadEnvFile(path.join(rootFolder, ".env"));
  } catch (err) {
  }

  const env = process.env;
  const isProd = env.NODE_ENV === "production";

  let jwtSecret = env.JWT_SECRET;
  if (!jwtSecret) {
    if (isProd) throw new Error("JWT_SECRET is required when NODE_ENV=production");
    jwtSecret = randomBytes(32).toString("hex");
    console.warn("JWT_SECRET is not set. Using a temporary one, so logins reset on every restart.");
  }

  const origins = (env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    isProd: isProd,
    port: Number(env.PORT) || 5000,
    jwtSecret: jwtSecret,
    tokenTtlSeconds: 60 * 60 * 24 * 7,
    origins: origins,
    trustProxy: env.TRUST_PROXY === "1" || env.TRUST_PROXY === "true",
    ...overrides,
  };
}
