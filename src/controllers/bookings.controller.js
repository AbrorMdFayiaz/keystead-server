import { db } from "../../db.js";

export async function getMyBookings(req, res) {
  res.json(await db.collection("bookings").find({ userId: req.userId }).sort({ bookingDate: -1 }).toArray());
}
