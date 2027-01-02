import { db } from "../../db.js";

const reviews = db.collection("reviews");

// Public: never send emails here
export async function getTopReviews(req, res) {
  const items = await reviews.find({ rating: { $gte: 4 } }, { projection: { email: 0, userId: 0 } })
    .sort({ date: -1 }).limit(4).toArray();
  res.json(items);
}

export async function getPropertyReviews(req, res) {
  const items = await reviews.find({ propertyId: req.params.id }, { projection: { userId: 0 } })
    .sort({ date: -1 }).toArray();
  res.json(items);
}

export async function saveReview(req, res) {
  const rating = Number(req.body?.rating);
  const comment = String(req.body?.comment || "").trim().slice(0, 500);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !comment)
    return res.status(400).json({ message: "Give a rating from 1 to 5 and a comment" });

  const property = await db.collection("properties").findOne({ _id: req.objectId, status: "approved" });
  if (!property) return res.status(404).json({ message: "Property not found" });

  if (property.ownerId === req.userId) return res.status(403).json({ message: "You cannot review your own property" });

  // Name and email come from the database, not from the browser
  await reviews.updateOne(
    { userId: req.userId, propertyId: req.params.id },
    { $set: { name: req.user.name, email: req.user.email, rating, comment, date: new Date() } },
    { upsert: true }
  );
  res.json({ message: "Review saved" });
}
