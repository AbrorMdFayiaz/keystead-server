import { db } from "../../db.js";

const requests = db.collection("ownerRequests");

export async function apply(req, res) {
  const message = String(req.body?.message || "").trim().slice(0, 500);
  if (await requests.findOne({ userId: req.userId, status: "pending" }))
    return res.status(409).json({ message: "You already have a pending request" });

  await requests.insertOne({
    userId: req.userId, name: req.user.name, email: req.user.email,
    message, status: "pending", createdAt: new Date(),
  });
  res.status(201).json({ message: "Request sent" });
}

export async function getMine(req, res) {
  const [latest] = await requests.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(1).toArray();
  res.json(latest || null);
}
