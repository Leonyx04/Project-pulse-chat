// Starts the API and the React dev server together: npm run dev
import { spawn } from "node:child_process";

const isWindows = process.platform === "win32";
const reset = "\x1b[0m";
const apps = [
  { name: "api", color: "\x1b[36m", args: ["run", "dev", "--prefix", "backend"] },
  { name: "web", color: "\x1b[35m", args: ["run", "dev", "--prefix", "frontend"] },
];

const forward = (stream, out, label) => {
  let pending = "";
  const write = (line) => out.write(`${label} ${line}\n`);
  stream.on("data", (chunk) => {
    pending += chunk;
    const lines = pending.split(/\r?\n/);
    pending = lines.pop();
    lines.forEach(write);
  });
  stream.on("end", () => pending && write(pending));
};

const children = apps.map(({ name, color, args }) => {
  const child = spawn("npm", args, {
    shell: true,
    detached: !isWindows, // own process group, so the whole tree can be stopped together
    stdio: ["inherit", "pipe", "pipe"],
    env: { ...process.env, FORCE_COLOR: "1" },
  });
  const label = `${color}[${name}]${reset}`;
  forward(child.stdout, process.stdout, label);
  forward(child.stderr, process.stderr, label);
  child.on("exit", (code) => {
    if (!stopping) console.log(`${label} stopped (exit code ${code})`);
    stopAll(code ?? 0);
  });
  return child;
});

let stopping = false;
function stopAll(code) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    try {
      if (isWindows) spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"]);
      else process.kill(-child.pid, "SIGTERM");
    } catch {
      // already gone
    }
  }
  setTimeout(() => process.exit(code), 800);
}
process.on("SIGINT", () => stopAll(0));
process.on("SIGTERM", () => stopAll(0));
