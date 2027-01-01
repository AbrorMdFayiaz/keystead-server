import { db } from "../../db.js";
import { propertyInput } from "../utils/propertyInput.js";

const properties = db.collection("properties");
const invalid = { message: "Please fill all fields correctly" };

export async function getMine(req, res) {
  res.json(await properties.find({ ownerId: req.userId }).sort({ createdAt: -1 }).toArray());
}

export async function create(req, res) {
  const data = propertyInput(req.body);
  if (!data) return res.status(400).json(invalid);
  await properties.insertOne({
    ...data, ownerId: req.userId, ownerName: req.user.name, ownerEmail: req.user.email,
    status: "pending", createdAt: new Date(),
  });
  res.status(201).json({ message: "Property sent for approval" });
}

export async function update(req, res) {
  const data = propertyInput(req.body);
  if (!data) return res.status(400).json(invalid);
  // An edited property must be approved again
  const result = await properties.updateOne(
    { _id: req.objectId, ownerId: req.userId },
    { $set: { ...data, status: "pending" }, $unset: { feedback: "" } }
  );
  if (!result.matchedCount) return res.status(404).json({ message: "Property not found" });
  res.json({ message: "Updated" });
}

export async function remove(req, res) {
  const result = await properties.deleteOne({ _id: req.objectId, ownerId: req.userId });
  if (!result.deletedCount) return res.status(404).json({ message: "Property not found" });
  await db.collection("favorites").deleteMany({ propertyId: req.params.id });
  res.json({ message: "Deleted" });
}
