import { Router } from "express";
import { getFeatured, getProperties, getProperty } from "../controllers/properties.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";
import { requireObjectId } from "../middleware/requireObjectId.js";

const router = Router();
router.get("/featured", getFeatured);
router.get("/", getProperties);
router.get("/:id", verifyToken, requireObjectId, getProperty);
export default router;
