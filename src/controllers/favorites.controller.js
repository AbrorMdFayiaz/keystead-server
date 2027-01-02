import { db } from "../../db.js";

const favorites = db.collection("favorites");

export async function getFavorites(req, res) {
  res.json(await favorites.find({ userId: req.userId }).toArray());
}

export async function addFavorite(req, res) {
  const property = await db.collection("properties").findOne({ _id: req.objectId, status: "approved" });
  if (!property) return res.status(404).json({ message: "Property not found" });

  if (property.ownerId === req.userId) return res.status(403).json({ message: "You cannot save your own property" });
  
  // upsert: clicking twice never creates a duplicate
  await favorites.updateOne(
    { userId: req.userId, propertyId: req.params.id },
    { $set: { title: property.title, location: property.location, rent: property.rent } },
    { upsert: true }
  );
  res.json({ saved: true });
}

export async function removeFavorite(req, res) {
  await favorites.deleteOne({ userId: req.userId, propertyId: req.params.id });
  res.json({ saved: false });
}
