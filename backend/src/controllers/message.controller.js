import mongoose from "mongoose";
import User from "../models/user.model.js";
import Message from "../models/message.model.js";
import cloudinary from "../lib/cloudinary.js";
import { emitToUser } from "../lib/socket.js";
import { isImageDataUrl, toPublicUser } from "../lib/utils.js";

const MAX_TEXT_LENGTH = 2000;
const HISTORY_LIMIT = 200;

export async function getUsersForSidebar(req, res) {
  const users = await User.find({ _id: { $ne: req.user._id } })
    .select("-password")
    .sort({ fullName: 1 });
  res.json(users.map(toPublicUser));
}

export async function getMessages(req, res) {
  const { id: otherId } = req.params;
  if (!mongoose.isValidObjectId(otherId)) {
    return res.status(400).json({ message: "That user does not exist" });
  }

  const myId = req.user._id;
  // Newest first so the limit keeps the latest messages, then flip to chronological order.
  const messages = await Message.find({
    $or: [
      { senderId: myId, receiverId: otherId },
      { senderId: otherId, receiverId: myId },
    ],
  })
    .sort({ createdAt: -1 })
    .limit(HISTORY_LIMIT);

  res.json(messages.reverse());
}

export async function sendMessage(req, res) {
  const { id: receiverId } = req.params;
  const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
  const { image } = req.body;

  if (!mongoose.isValidObjectId(receiverId)) {
    return res.status(400).json({ message: "That user does not exist" });
  }
  if (String(receiverId) === String(req.user._id)) {
    return res.status(400).json({ message: "You can’t message yourself" });
  }
  if (!text && !image) {
    return res.status(400).json({ message: "Write a message or attach an image" });
  }
  if (text.length > MAX_TEXT_LENGTH) {
    return res.status(400).json({ message: `Messages can be up to ${MAX_TEXT_LENGTH} characters` });
  }
  if (image && !isImageDataUrl(image)) {
    return res.status(400).json({ message: "Attach a valid image" });
  }
  if (!(await User.exists({ _id: receiverId }))) {
    return res.status(404).json({ message: "That user does not exist" });
  }

  let imageUrl;
  if (image) {
    try {
      const uploaded = await cloudinary.uploader.upload(image, { folder: "pulse-chat/messages" });
      imageUrl = uploaded.secure_url;
    } catch (error) {
      console.error("Cloudinary upload failed:", error.message);
      return res.status(502).json({ message: "Could not upload the image. Try again" });
    }
  }

  const message = await Message.create({
    senderId: req.user._id,
    receiverId,
    text,
    image: imageUrl,
  });

  emitToUser(receiverId, "newMessage", message);
  res.status(201).json(message);
}
