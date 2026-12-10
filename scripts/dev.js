import { spawn } from "node:child_process";

const apps = [
  { name: "backend ", cmd: "npm --prefix backend run dev", color: "\x1b[36m" },
  { name: "frontend", cmd: "npm --prefix frontend run dev", color: "\x1b[35m" },
];
const reset = "\x1b[0m";
const children = [];
let stopping = false;

function stopAll(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const c of children) c.kill();
  setTimeout(() => process.exit(code), 300);
}

for (const app of apps) {
  const child = spawn(app.cmd, { shell: true, stdio: ["ignore", "pipe", "pipe"] });
  children.push(child);
  const print = (chunk) => {
    for (const line of chunk.toString().split(/\r?\n/)) {
      if (line.trim()) console.log(`${app.color}[${app.name}]${reset} ${line}`);
    }
  };
  child.stdout.on("data", print);
  child.stderr.on("data", print);
  child.on("exit", (code) => {
    if (stopping) return;
    console.log(`${app.color}[${app.name}]${reset} stopped (exit code ${code}). Stopping the others too.`);
    stopAll(code || 1);
  });
}
process.on("SIGINT", () => stopAll(0));
process.on("SIGTERM", () => stopAll(0));
