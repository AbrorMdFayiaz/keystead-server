import { Router } from "express";
import { getFeatured, getProperties } from "../controllers/properties.controller.js";

const router = Router();
router.get("/featured", getFeatured);
router.get("/", getProperties);
export default router;
