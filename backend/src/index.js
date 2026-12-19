import "dotenv/config"; // must stay first so env vars exist before other modules load
import crypto from "crypto";
import fs from "fs";
import http from "http";
import path from "path";

import app from "./app.js";
import { config } from "./lib/config.js";
import { startDatabase, stopDatabase } from "./lib/db.js";
import { initSocket } from "./lib/socket.js";

// Sessions need a secret. In development one is generated once and reused, so
// the app runs without any setup. Production must provide its own.
function ensureJwtSecret() {
  if (process.env.JWT_SECRET?.trim()) return;

  if (config.isProduction) {
    console.error("JWT_SECRET is required in production. Set it in your hosting environment.");
    process.exit(1);
  }

  const file = path.join(config.dataDir, "jwt-secret");
  fs.mkdirSync(config.dataDir, { recursive: true });
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, crypto.randomBytes(48).toString("hex"), { mode: 0o600 });
  }
  process.env.JWT_SECRET = fs.readFileSync(file, "utf8").trim();
  console.warn("JWT_SECRET is not set, so a generated development secret is being used.");
}
ensureJwtSecret();

if (!process.env.CLOUDINARY_CLOUD_NAME) {
  console.warn("Cloudinary is not configured: profile photos and image messages will fail.");
}

const PORT = Number(process.env.PORT) || 5001;
const server = http.createServer(app);
initSocket(server);

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Close the other program, or set a different PORT in backend/.env.`);
  } else {
    console.error(error);
  }
  process.exit(1);
});

// Start listening first so the app can explain a database problem instead of just being unreachable.
server.listen(PORT, () => console.log(`Pulse server listening on http://localhost:${PORT}`));
startDatabase();

let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  server.close();
  await stopDatabase();
  // nodemon restarts with SIGUSR2 and expects the process to end with that same signal.
  if (signal === "SIGUSR2") process.kill(process.pid, "SIGUSR2");
  else process.exit(0);
}
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.once("SIGUSR2", () => shutdown("SIGUSR2"));
