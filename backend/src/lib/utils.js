import jwt from "jsonwebtoken";
import { config } from "./config.js";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "strict",
  secure: config.isProduction,
});

export function generateToken(userId, res) {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.cookie("jwt", token, { ...cookieOptions(), maxAge: SEVEN_DAYS_MS });
  return token;
}

// Only expose fields the client needs (never the password hash).
export const toPublicUser = (user) => ({
  _id: user._id,
  fullName: user.fullName,
  email: user.email,
  profilePic: user.profilePic,
  createdAt: user.createdAt,
});

export const isImageDataUrl = (value) =>
  typeof value === "string" && /^data:image\/[a-z0-9.+-]+;base64,/i.test(value);
