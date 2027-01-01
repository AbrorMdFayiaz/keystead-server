import { Router } from "express";
import * as property from "../controllers/ownerProperties.controller.js";
import { getOwnerBookings, setBookingStatus } from "../controllers/bookings.controller.js";
import { getOwnerSummary } from "../controllers/dashboard.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";
import { loadCurrentUser } from "../middleware/loadCurrentUser.js";
import { requireRole } from "../middleware/requireRole.js";
import { requireObjectId } from "../middleware/requireObjectId.js";

const router = Router();
router.use(verifyToken, loadCurrentUser, requireRole("owner"));
router.get("/summary", getOwnerSummary);
router.get("/properties", property.getMine);
router.post("/properties", property.create);
router.put("/properties/:id", requireObjectId, property.update);
router.delete("/properties/:id", requireObjectId, property.remove);
router.get("/bookings", getOwnerBookings);
router.patch("/bookings/:id", requireObjectId, setBookingStatus);
export default router;
