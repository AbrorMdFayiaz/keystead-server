import { Router } from "express";
import { getFavorites, addFavorite, removeFavorite } from "../controllers/favorites.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";
import { loadCurrentUser } from "../middleware/loadCurrentUser.js";
import { requireRole } from "../middleware/requireRole.js";
import { requireObjectId } from "../middleware/requireObjectId.js";

const router = Router();
router.use(verifyToken, loadCurrentUser, requireRole("tenant", "owner"));
router.get("/", getFavorites);
router.post("/:id", requireObjectId, addFavorite);
router.delete("/:id", requireObjectId, removeFavorite);
export default router;
