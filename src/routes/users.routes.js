import { Router } from "express";
import { getMe } from "../controllers/users.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";
import { loadCurrentUser } from "../middleware/loadCurrentUser.js";

const router = Router();
router.get("/me", verifyToken, loadCurrentUser, getMe);
export default router;
