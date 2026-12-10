import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function at(...parts) {
  return path.join(root, ...parts);
}

if (existsSync(at("backend", ".env"))) {
  console.log("backend/.env already exists, leaving it as it is.");
} else {
  const example = readFileSync(at("backend", ".env.example"), "utf8");
  const secret = randomBytes(32).toString("hex");
  writeFileSync(at("backend", ".env"), example.replace(/^JWT_SECRET=.*$/m, "JWT_SECRET=" + secret));
  console.log("Created backend/.env");
}

if (existsSync(at("frontend", ".env"))) {
  console.log("frontend/.env already exists, leaving it as it is.");
} else {
  writeFileSync(at("frontend", ".env"), "VITE_API_URL=http://localhost:5000\n");
  console.log("Created frontend/.env");
}
