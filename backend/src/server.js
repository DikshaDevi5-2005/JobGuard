import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { createMemoryDb } from "./memoryDb.js";
import { createScorer } from "./scorer.js";

const config = loadConfig();
const db = createMemoryDb();
const scorer = createScorer();
const app = createApp({ db, config, scorer });

const server = app.listen(config.port, () => {
  console.log("JobGuard API running on http://localhost:" + config.port);
  console.log("Storage: in-memory (MongoDB not added yet)");
  console.log("Scoring: built-in JavaScript rules (Python ML service not added yet)");
});

function shutdown() {
  server.close(async () => {
    await db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
