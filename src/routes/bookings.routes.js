import { Router } from "express";
import { getMyBookings } from "../controllers/bookings.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";
import { loadCurrentUser } from "../middleware/loadCurrentUser.js";
import { requireRole } from "../middleware/requireRole.js";

const router = Router();
router.get("/mine", verifyToken, loadCurrentUser, requireRole("tenant", "owner"), getMyBookings);
export default router;
