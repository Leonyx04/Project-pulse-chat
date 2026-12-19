import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));

// Read lazily so values are correct no matter when dotenv runs.
export const config = {
  get clientUrl() {
    return process.env.CLIENT_URL || "http://localhost:5173";
  },
  get isProduction() {
    return process.env.NODE_ENV === "production";
  },
  // backend/.data holds the built-in development database and a generated secret.
  // It is git-ignored and never used in production.
  dataDir: path.resolve(here, "../../.data"),
};

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

// Used for both HTTP (CORS) and WebSockets. In development any localhost port is fine,
// so it still works when Vite moves to 5174 because 5173 is busy.
export function isAllowedOrigin(origin) {
  if (!origin) return true; // same-origin requests and tools like curl
  if (origin === config.clientUrl) return true;
  if (config.isProduction) return false;
  try {
    return LOCAL_HOSTS.has(new URL(origin).hostname);
  } catch {
    return false;
  }
}
