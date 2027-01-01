import { db } from "../../db.js";

const bookings = db.collection("bookings");

export async function getMyBookings(req, res) {
  res.json(await bookings.find({ userId: req.userId }).sort({ bookingDate: -1 }).toArray());
}

export async function getOwnerBookings(req, res) {
  res.json(await bookings.find({ ownerId: req.userId }).sort({ bookingDate: -1 }).toArray());
}

export async function setBookingStatus(req, res) {
  const status = req.body?.status;
  if (!["Approved", "Rejected"].includes(status)) return res.status(400).json({ message: "Invalid status" });
  const result = await bookings.updateOne(
    { _id: req.objectId, ownerId: req.userId, bookingStatus: "Pending" },
    { $set: { bookingStatus: status } }
  );
  if (!result.matchedCount) return res.status(404).json({ message: "Pending booking not found" });
  res.json({ message: status });
}
