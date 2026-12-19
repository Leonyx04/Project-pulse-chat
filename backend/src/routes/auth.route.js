import { Router } from "express";
import { asyncHandler } from "../lib/asyncHandler.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { requireDatabase } from "../middleware/database.middleware.js";
import { checkAuth, login, logout, signup, updateProfile } from "../controllers/auth.controller.js";

const router = Router();

router.post("/signup", requireDatabase, asyncHandler(signup));
router.post("/login", requireDatabase, asyncHandler(login));
router.post("/logout", logout);
router.get("/check", requireDatabase, protectRoute, checkAuth);
router.put("/profile", requireDatabase, protectRoute, asyncHandler(updateProfile));

export default router;
