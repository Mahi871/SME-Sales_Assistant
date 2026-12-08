#!/usr/bin/env node
/**
 * One command for local development: starts the Python backend AND the React frontend.
 *   cd frontend && npm run dev        (or, from the project root: node scripts/dev.mjs)
 *
 * First run: creates backend/.venv and installs backend/requirements.txt.
 * If a backend is already running on port 5000 it is reused.
 */
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BACKEND = path.join(ROOT, "backend");
const FRONTEND = path.join(ROOT, "frontend");
const VENV = path.join(BACKEND, ".venv");
const WIN = process.platform === "win32";
const VENV_PY = path.join(VENV, WIN ? "Scripts/python.exe" : "bin/python");
const PORT = 5000;

const log = (msg) => console.log(`\x1b[31m[dev]\x1b[0m ${msg}`);
const fail = (msg) => { console.error(`\x1b[31m[dev] ${msg}\x1b[0m`); process.exit(1); };

const portOpen = (port) =>
  new Promise((resolve) => {
    const s = net.connect({ host: "127.0.0.1", port }, () => { s.end(); resolve(true); });
    s.on("error", () => resolve(false));
  });

function findPython() {
  const candidates = WIN ? [["py", ["-3"]], ["python", []], ["python3", []]] : [["python3", []], ["python", []]];
  for (const [cmd, args] of candidates) {
    const r = spawnSync(cmd, [...args, "-c", "import sys; print(sys.version_info[:2] >= (3, 10))"], { encoding: "utf8" });
    if (r.status === 0 && r.stdout.trim() === "True") return [cmd, args];
  }
  return null;
}

function ensureBackendEnv() {
  if (!existsSync(VENV_PY)) {
    const py = findPython();
    if (!py) fail("Python 3.10+ not found. Install it from https://www.python.org/downloads/ (Windows: tick 'Add python.exe to PATH'), then run again.");
    log("Creating Python virtual environment (first run)…");
    const r = spawnSync(py[0], [...py[1], "-m", "venv", VENV], { stdio: "inherit" });
    if (r.status !== 0) fail("Could not create backend/.venv");
  }
  // Re-install packages only when requirements.txt changes.
  const req = readFileSync(path.join(BACKEND, "requirements.txt"));
  const hash = createHash("sha256").update(req).digest("hex");
  const stamp = path.join(VENV, ".requirements.sha256");
  if (!existsSync(stamp) || readFileSync(stamp, "utf8") !== hash) {
    log("Installing Python packages…");
    const r = spawnSync(VENV_PY, ["-m", "pip", "install", "-q", "-r", "requirements.txt"], { cwd: BACKEND, stdio: "inherit" });
    if (r.status !== 0) fail("pip install failed — see the messages above.");
    writeFileSync(stamp, hash);
  }
}

async function waitForBackend(child, seconds = 30) {
  for (let i = 0; i < seconds * 4; i++) {
    if (child.exitCode !== null) fail("The backend stopped while starting — see the error above.");
    if (await portOpen(PORT)) return;
    await new Promise((r) => setTimeout(r, 250));
  }
  fail(`The backend did not start on port ${PORT} within ${seconds}s.`);
}

const children = [];
const stopAll = () => { for (const c of children) if (c.exitCode === null) c.kill(); };
process.on("SIGINT", () => { stopAll(); process.exit(0); });
process.on("SIGTERM", () => { stopAll(); process.exit(0); });
process.on("exit", stopAll);

if (await portOpen(PORT)) {
  log(`A backend is already running on port ${PORT} — using it.`);
} else {
  ensureBackendEnv();
  log(`Starting backend on http://127.0.0.1:${PORT} …`);
  const api = spawn(VENV_PY, ["-m", "uvicorn", "app.main:app", "--reload", "--host", "127.0.0.1", "--port", String(PORT)], { cwd: BACKEND, stdio: "inherit" });
  children.push(api);
  await waitForBackend(api);
  log("Backend is ready.");
}

const viteBin = path.join(FRONTEND, "node_modules", "vite", "bin", "vite.js");
if (!existsSync(viteBin)) fail("Frontend packages are missing. Run:  cd frontend && npm install");
log("Starting frontend…  open http://localhost:5173");
const web = spawn(process.execPath, [viteBin], { cwd: FRONTEND, stdio: "inherit" });
children.push(web);
web.on("exit", (code) => { stopAll(); process.exit(code ?? 0); });
