import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { config } from "./config.js";

// Fail fast instead of hanging for 10 seconds when the database is down.
mongoose.set("bufferCommands", false);

let embedded = null;

// Only report drops of an established connection, not failed first attempts.
let wasConnected = false;
mongoose.connection.on("connected", () => (wasConnected = true));
mongoose.connection.on("disconnected", () => wasConnected && console.warn("MongoDB disconnected"));
mongoose.connection.on("reconnected", () => console.log("MongoDB reconnected"));

class DatabaseSetupError extends Error {
  constructor(message, hint) {
    super(message);
    this.hint = hint;
  }
}

// In development, with no MONGODB_URI, run a real MongoDB inside the project so
// nothing has to be installed or signed up for. Data is kept in backend/.data.
async function startEmbedded() {
  if (!embedded) {
    let MongoMemoryServer;
    try {
      ({ MongoMemoryServer } = await import("mongodb-memory-server-core"));
    } catch {
      throw new DatabaseSetupError(
        "The built-in development database is not installed",
        "Run `npm install --prefix backend`, or set MONGODB_URI in backend/.env."
      );
    }

    const dbPath = path.join(config.dataDir, "mongodb");
    fs.mkdirSync(dbPath, { recursive: true });
    console.log("MONGODB_URI is not set, so Pulse is starting its built-in development database.");
    console.log("The first run downloads MongoDB (a few hundred MB, one time only). Please wait...");

    try {
      embedded = await MongoMemoryServer.create({
        instance: { dbPath, storageEngine: "wiredTiger" },
      });
    } catch (error) {
      throw new DatabaseSetupError(
        `Could not start the built-in database: ${error.message}`,
        "Check your internet connection (the first run downloads MongoDB). " +
          "Or set MONGODB_URI in backend/.env to a MongoDB Atlas or local MongoDB address."
      );
    }
  }
  return embedded.getUri("pulse-chat");
}

async function resolveUri() {
  const configured = process.env.MONGODB_URI?.trim();
  if (configured) return configured;
  if (config.isProduction) {
    throw new DatabaseSetupError("MONGODB_URI is not set", "Set MONGODB_URI in your hosting environment.");
  }
  return startEmbedded();
}

// Turn common driver errors into something a person can act on.
function hintFor(error, uri = "") {
  if (error.hint) return error.hint;
  const message = error.message || "";

  if (uri.includes("<")) {
    return "MONGODB_URI still has placeholder text. Replace <password> (without the < >) with your real password, or leave MONGODB_URI empty to use the built-in database.";
  }
  if (/Invalid scheme|must start with|Invalid connection string/i.test(message)) {
    return "MONGODB_URI must start with mongodb:// or mongodb+srv:// (a value like ... is just a placeholder). Paste your real connection string, or leave MONGODB_URI empty to use the built-in database.";
  }
  if (/querySrv/i.test(message)) {
    return "Your network is blocking the DNS lookup MongoDB Atlas needs. Switch your DNS to 8.8.8.8, or use Atlas's standard (non-SRV) connection string that starts with mongodb://.";
  }
  if (/bad auth|Authentication failed/i.test(message)) {
    return "The username or password in MONGODB_URI is wrong. Special characters in the password must be URL-encoded.";
  }
  if (/ENOTFOUND/i.test(message)) {
    return "The host in MONGODB_URI can't be found. Check the connection string and your internet connection.";
  }
  if (/ECONNREFUSED/i.test(message)) {
    return "Nothing is listening at that address. Start MongoDB, or leave MONGODB_URI empty to use the built-in database.";
  }
  if (/Server selection timed out|ReplicaSetNoPrimary|whitelist|not allowed/i.test(message)) {
    return "For MongoDB Atlas, add your IP address under Network Access (0.0.0.0/0 allows any address), then wait a minute.";
  }
  return null;
}

// Keeps trying in the background so the API can report the problem instead of
// disappearing, and recovers by itself once the database becomes reachable.
export function startDatabase() {
  let attempt = 0;

  const run = async () => {
    let uri;
    try {
      uri = await resolveUri();
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
      console.log(`MongoDB connected (${mongoose.connection.host}/${mongoose.connection.name})`);
    } catch (error) {
      attempt += 1;
      const delay = Math.min(attempt * 5, 30);
      console.error(`\nDatabase connection failed (attempt ${attempt}): ${error.message}`);
      const hint = hintFor(error, uri);
      if (hint) console.error(`How to fix it: ${hint}`);
      console.error(`The server is still running. Retrying in ${delay}s.\n`);
      setTimeout(run, delay * 1000);
    }
  };

  return run();
}

export const isDatabaseConnected = () => mongoose.connection.readyState === 1;

export async function stopDatabase() {
  await mongoose.connection.close().catch(() => {});
  if (embedded) {
    await embedded.stop().catch(() => {});
    embedded = null;
  }
}
