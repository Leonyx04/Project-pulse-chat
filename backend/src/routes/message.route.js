import { Router } from "express";
import { asyncHandler } from "../lib/asyncHandler.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { requireDatabase } from "../middleware/database.middleware.js";
import { getMessages, getUsersForSidebar, sendMessage } from "../controllers/message.controller.js";

const router = Router();

router.use(requireDatabase, protectRoute);
router.get("/users", asyncHandler(getUsersForSidebar));
router.get("/:id", asyncHandler(getMessages));
router.post("/send/:id", asyncHandler(sendMessage));

export default router;
