import { Router } from "express";
import { createCheckout, confirmPayment } from "../controllers/payments.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";
import { loadCurrentUser } from "../middleware/loadCurrentUser.js";
import { requireRole } from "../middleware/requireRole.js";
import { requireObjectId } from "../middleware/requireObjectId.js";

const router = Router();
router.use(verifyToken, loadCurrentUser, requireRole("tenant", "owner"));
router.post("/checkout/:id", requireObjectId, createCheckout);
router.post("/confirm", confirmPayment);
export default router;
