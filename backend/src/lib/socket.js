import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { isAllowedOrigin } from "./config.js";

let io = null;
// A person can have several tabs open, so track a set of sockets per user.
const socketsByUser = new Map();

function readCookie(header = "", name) {
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i !== -1 && part.slice(0, i).trim() === name) {
      return decodeURIComponent(part.slice(i + 1).trim());
    }
  }
  return null;
}

const broadcastOnlineUsers = () => io?.emit("getOnlineUsers", [...socketsByUser.keys()]);

export function initSocket(server) {
  io = new Server(server, {
    cors: { origin: (origin, done) => done(null, isAllowedOrigin(origin)), credentials: true },
  });

  // Identify the user from the signed session cookie, not from anything the client claims.
  io.use((socket, next) => {
    try {
      const token = readCookie(socket.handshake.headers.cookie, "jwt");
      if (!token) throw new Error("Missing token");
      const { userId } = jwt.verify(token, process.env.JWT_SECRET);
      socket.data.userId = String(userId);
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const { userId } = socket.data;
    if (!socketsByUser.has(userId)) socketsByUser.set(userId, new Set());
    socketsByUser.get(userId).add(socket.id);
    broadcastOnlineUsers();

    socket.on("disconnect", () => {
      const ids = socketsByUser.get(userId);
      ids?.delete(socket.id);
      if (ids && ids.size === 0) socketsByUser.delete(userId);
      broadcastOnlineUsers();
    });
  });

  return io;
}

export function emitToUser(userId, event, payload) {
  for (const socketId of socketsByUser.get(String(userId)) ?? []) {
    io?.to(socketId).emit(event, payload);
  }
}
