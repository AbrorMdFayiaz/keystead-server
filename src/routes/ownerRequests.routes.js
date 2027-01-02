import { Router } from "express";
import { apply, getMine } from "../controllers/ownerRequests.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";
import { loadCurrentUser } from "../middleware/loadCurrentUser.js";
import { requireRole } from "../middleware/requireRole.js";

const router = Router();
router.use(verifyToken, loadCurrentUser);
router.post("/", requireRole("tenant"), apply);
router.get("/mine", requireRole("tenant", "owner"), getMine);
export default router;
