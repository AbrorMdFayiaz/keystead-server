import { Router } from "express";
import { getTopReviews, getPropertyReviews, saveReview } from "../controllers/reviews.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";
import { loadCurrentUser } from "../middleware/loadCurrentUser.js";
import { requireRole } from "../middleware/requireRole.js";
import { requireObjectId } from "../middleware/requireObjectId.js";

const router = Router();
router.get("/featured", getTopReviews);
router.get("/property/:id", verifyToken, requireObjectId, getPropertyReviews);
router.post("/property/:id", verifyToken, loadCurrentUser, requireRole("tenant", "owner"), requireObjectId, saveReview);
export default router;
