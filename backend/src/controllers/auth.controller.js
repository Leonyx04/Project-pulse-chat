import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import cloudinary from "../lib/cloudinary.js";
import { cookieOptions, generateToken, isImageDataUrl, toPublicUser } from "../lib/utils.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text = (value) => (typeof value === "string" ? value.trim() : "");

export async function signup(req, res) {
  const fullName = text(req.body.fullName);
  const email = text(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (!fullName || !email || !password) {
    return res.status(400).json({ message: "Fill in your name, email and password" });
  }
  if (fullName.length > 60) {
    return res.status(400).json({ message: "Your name can be up to 60 characters" });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ message: "Enter a valid email address" });
  }
  // bcrypt only uses the first 72 bytes of a password.
  if (password.length < 6 || password.length > 72) {
    return res.status(400).json({ message: "Password must be 6 to 72 characters" });
  }
  if (await User.exists({ email })) {
    return res.status(400).json({ message: "That email is already registered" });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ fullName, email, password: hashed });

  generateToken(user._id, res);
  res.status(201).json(toPublicUser(user));
}

export async function login(req, res) {
  const email = text(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (!email || !password) {
    return res.status(400).json({ message: "Enter your email and password" });
  }

  const user = await User.findOne({ email });
  // Same message for both cases so the API does not reveal which emails exist.
  const valid = user && (await bcrypt.compare(password, user.password));
  if (!valid) return res.status(400).json({ message: "Email or password is incorrect" });

  generateToken(user._id, res);
  res.json(toPublicUser(user));
}

export function logout(req, res) {
  res.clearCookie("jwt", cookieOptions());
  res.json({ message: "Logged out" });
}

export async function updateProfile(req, res) {
  const { profilePic } = req.body;
  if (!isImageDataUrl(profilePic)) {
    return res.status(400).json({ message: "Choose an image to upload" });
  }

  let uploaded;
  try {
    uploaded = await cloudinary.uploader.upload(profilePic, {
      folder: "pulse-chat/avatars",
      transformation: [{ width: 400, height: 400, crop: "fill", gravity: "auto" }],
    });
  } catch (error) {
    console.error("Cloudinary upload failed:", error.message);
    return res.status(502).json({ message: "Could not upload the image. Try again" });
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { profilePic: uploaded.secure_url },
    { new: true }
  );
  res.json(toPublicUser(user));
}

export function checkAuth(req, res) {
  res.json(toPublicUser(req.user));
}
