import { config } from "../lib/config.js";
import { isDatabaseConnected } from "../lib/db.js";

export function requireDatabase(req, res, next) {
  if (isDatabaseConnected()) return next();
  res.status(503).json({
    message: config.isProduction
      ? "The service is temporarily unavailable. Try again shortly"
      : "The database isn’t connected. Check the backend terminal for the reason, then try again",
  });
}
