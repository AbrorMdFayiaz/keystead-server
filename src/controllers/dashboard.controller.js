import { db } from "../../db.js";

export async function getOwnerSummary(req, res) {
  const [bookings, totalProperties] = await Promise.all([
    db.collection("bookings").find({ ownerId: req.userId }).toArray(),
    db.collection("properties").countDocuments({ ownerId: req.userId }),
  ]);
  const paid = bookings.filter((b) => b.paymentStatus === "Paid" && b.bookingStatus !== "Rejected");

  const now = new Date();
  const monthly = Array.from({ length: 12 }, (_, i) => {
    const start = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - 10 + i, 1);
    const earnings = paid
      .filter((b) => b.bookingDate >= start && b.bookingDate < end)
      .reduce((sum, b) => sum + b.amount, 0);
    return { month: start.toLocaleString("en", { month: "short" }), earnings };
  });

  res.json({
    totalEarnings: paid.reduce((sum, b) => sum + b.amount, 0),
    totalProperties,
    totalBookings: bookings.filter((b) => b.bookingStatus === "Approved").length,
    monthly,
  });
}
