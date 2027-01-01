import { Router } from "express";
import * as admin from "../controllers/admin.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";
import { loadCurrentUser } from "../middleware/loadCurrentUser.js";
import { requireRole } from "../middleware/requireRole.js";
import { requireObjectId } from "../middleware/requireObjectId.js";

const router = Router();
router.use(verifyToken, loadCurrentUser, requireRole("admin"));
router.get("/users", admin.getUsers);
router.patch("/users/:id", requireObjectId, admin.changeRole);
router.get("/properties", admin.getProperties);
router.patch("/properties/:id/status", requireObjectId, admin.setStatus);
router.put("/properties/:id", requireObjectId, admin.updateProperty);
router.delete("/properties/:id", requireObjectId, admin.deleteProperty);
router.get("/bookings", admin.getBookings);
router.get("/transactions", admin.getTransactions);
export default router;
