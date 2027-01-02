import { ObjectId } from "mongodb";
import { db } from "../../db.js";
import { stripe } from "../config/stripe.js";

const bookings = db.collection("bookings");
const properties = db.collection("properties");

export async function createCheckout(req, res) {
  const moveInDate = String(req.body?.moveInDate || "");
  const contact = String(req.body?.contact || "").trim().slice(0, 30);
  const notes = String(req.body?.notes || "").slice(0, 400);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(moveInDate) || !contact)
    return res.status(400).json({ message: "Move-in date and contact number are required" });

  // The price comes from the database, never from the browser
  const property = await properties.findOne({ _id: req.objectId, status: "approved" });
  if (!property) return res.status(404).json({ message: "Property not found" });

  if (property.ownerId === req.userId) return res.status(403).json({ message: "You cannot book your own property" });

  const existing = await bookings.findOne({
    userId: req.userId, propertyId: req.params.id, bookingStatus: { $ne: "Rejected" },
  });
  if (existing) return res.status(409).json({ message: "You already booked this property" });

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: req.user.email,
    line_items: [{
      quantity: 1,
      price_data: {
        currency: "bdt",
        unit_amount: Math.round(property.rent * 100),
        product_data: { name: `Reservation: ${property.title}` },
      },
    }],
    metadata: { userId: req.userId, propertyId: req.params.id, moveInDate, contact, notes },
    success_url: `${process.env.CLIENT_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.CLIENT_URL}/properties/${req.params.id}`,
  });
  res.json({ url: session.url });
}

export async function confirmPayment(req, res) {
  const session = await stripe.checkout.sessions.retrieve(String(req.body?.sessionId));
  if (session.payment_status !== "paid" || session.metadata.userId !== req.userId)
    return res.status(400).json({ message: "Payment not verified" });

  const { propertyId, moveInDate, contact, notes } = session.metadata;
  const property = await properties.findOne({ _id: new ObjectId(propertyId) });

  // Upsert on sessionId: refreshing the success page adds nothing new
  await bookings.updateOne(
    { sessionId: session.id },
    { $setOnInsert: {
      userId: req.userId, tenantName: req.user.name, tenantEmail: req.user.email,
      propertyId, propertyName: property?.title, ownerId: property?.ownerId,
      moveInDate, contact, notes,
      amount: session.amount_total / 100,
      transactionId: session.payment_intent,
      bookingStatus: "Pending", paymentStatus: "Paid", bookingDate: new Date(),
    } },
    { upsert: true }
  );
  res.json({ transactionId: session.payment_intent });
}
