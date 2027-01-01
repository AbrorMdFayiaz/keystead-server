import { ObjectId } from "mongodb";
import { db } from "../../db.js";

// Reads the role from the database, so a role change applies immediately
export async function loadCurrentUser(req, res, next) {
  const user = ObjectId.isValid(req.userId)
    ? await db.collection("user").findOne({ _id: new ObjectId(req.userId) })
    : null;
  if (!user) return res.status(401).json({ message: "User not found" });
  req.user = user;
  next();
}
