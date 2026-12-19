import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import { config, isAllowedOrigin } from "./lib/config.js";
import { isDatabaseConnected } from "./lib/db.js";
import authRoutes from "./routes/auth.route.js";
import messageRoutes from "./routes/message.route.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "same-origin");
  next();
});

// Images are sent as base64, so allow a larger JSON body than the default.
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());
app.use(cors({ origin: (origin, done) => done(null, isAllowedOrigin(origin)), credentials: true }));

app.get("/api/health", (req, res) =>
  res.json({ status: "ok", database: isDatabaseConnected() ? "connected" : "disconnected" })
);
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api", (req, res) => res.status(404).json({ message: "Not found" }));

// In production the API also serves the built React app.
if (config.isProduction) {
  const dist = path.join(__dirname, "../../frontend/dist");
  app.use(express.static(dist));
  app.get("*", (req, res) => res.sendFile(path.join(dist, "index.html")));
}

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.code === 11000) {
    return res.status(400).json({ message: "That email is already registered" });
  }
  // Bad JSON or an oversized body arrive here with a 4xx status.
  if (err.status && err.status < 500) {
    return res.status(err.status).json({
      message: err.type === "entity.too.large" ? "That file is too large" : "Invalid request",
    });
  }
  console.error(err);
  res.status(500).json({ message: "Something went wrong on our side. Try again" });
});

export default app;
