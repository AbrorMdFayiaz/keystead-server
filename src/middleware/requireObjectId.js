import { ObjectId } from "mongodb";

export function requireObjectId(req, res, next) {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ message: "Invalid id" });
  req.objectId = new ObjectId(req.params.id);
  next();
}
