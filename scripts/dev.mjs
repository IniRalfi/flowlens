import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const rootDir = process.cwd();
const backendDir = path.join(rootDir, "backend");
const frontendDir = path.join(rootDir, "frontend");

const venvPython = path.join(backendDir, ".venv", "bin", "python");
const pythonBin = existsSync(venvPython) ? venvPython : "python3";

function prefixStream(stream, label) {
  let buffer = "";
  stream.on("data", (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (line.length > 0) {
        process.stdout.write(`[${label}] ${line}\n`);
      }
    }
  });
  stream.on("end", () => {
    if (buffer.length > 0) {
      process.stdout.write(`[${label}] ${buffer}\n`);
    }
  });
}

const backendProc = spawn(
  pythonBin,
  ["-m", "uvicorn", "app.main:app", "--reload", "--host", "0.0.0.0", "--port", "8001"],
  { cwd: backendDir, stdio: ["ignore", "pipe", "pipe"] }
);

const frontendProc = spawn("npm", ["run", "dev"], {
  cwd: frontendDir,
  stdio: ["ignore", "pipe", "pipe"],
});

prefixStream(backendProc.stdout, "backend");
prefixStream(backendProc.stderr, "backend");
prefixStream(frontendProc.stdout, "frontend");
prefixStream(frontendProc.stderr, "frontend");

backendProc.on("error", (err) => {
  process.stderr.write(
    `[backend] Gagal menjalankan uvicorn (${err.message}). Pastikan dependensi di backend/requirements.txt sudah terpasang.\n`
  );
});

frontendProc.on("error", (err) => {
  process.stderr.write(`[frontend] Gagal menjalankan Next.js (${err.message}).\n`);
});

let shuttingDown = false;
function shutdown(signal = "SIGTERM") {
  if (shuttingDown) return;
  shuttingDown = true;
  if (!backendProc.killed) backendProc.kill(signal);
  if (!frontendProc.killed) frontendProc.kill(signal);
  setTimeout(() => process.exit(0), 250);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

backendProc.on("exit", (code) => {
  if (!shuttingDown && code !== 0) {
    process.stderr.write(
      `[backend] Berhenti (exit code ${code}). Pastikan uvicorn terpasang di backend/.venv atau environment Python aktif.\n`
    );
  }
});

frontendProc.on("exit", (code) => {
  if (!shuttingDown) {
    process.stderr.write(`[frontend] Berhenti (exit code ${code}).\n`);
    shutdown();
  }
});
