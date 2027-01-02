import { ObjectId } from "mongodb";
import { db } from "../../db.js";
import { getPagination } from "../utils/pagination.js";
import { propertyInput } from "../utils/propertyInput.js";

const users = db.collection("user");
const properties = db.collection("properties");
const bookings = db.collection("bookings");

async function paged(col, query, sort, options = {}) {
  const { page, limit, skip } = getPagination(query, 8);
  const [items, total] = await Promise.all([
    col.find({}, options).sort(sort).skip(skip).limit(limit).toArray(),
    col.countDocuments(),
  ]);
  return { items, page, totalPages: Math.max(1, Math.ceil(total / limit)) };
}
const done = (res, count) =>
  count ? res.json({ message: "Done" }) : res.status(404).json({ message: "Not found" });

export async function getUsers(req, res) {
  res.json(await paged(users, req.query, { _id: -1 }, { projection: { name: 1, email: 1, role: 1 } }));
}
export async function changeRole(req, res) {
  const role = req.body?.role;
  if (!["tenant", "owner", "admin"].includes(role)) return res.status(400).json({ message: "Invalid role" });
  if (req.params.id === req.userId) return res.status(400).json({ message: "You cannot change your own role" });
  done(res, (await users.updateOne({ _id: req.objectId }, { $set: { role } })).matchedCount);
}
export async function getProperties(req, res) {
  res.json(await properties.find().sort({ createdAt: -1 }).toArray());
}
export async function setStatus(req, res) {
  const status = req.body?.status;
  const feedback = String(req.body?.feedback || "").trim().slice(0, 500);
  if (!["approved", "rejected"].includes(status) || (status === "rejected" && !feedback))
    return res.status(400).json({ message: "Status and rejection feedback are required" });
  done(res, (await properties.updateOne({ _id: req.objectId },
    { $set: { status, feedback: status === "rejected" ? feedback : "" } })).matchedCount);
}
export async function updateProperty(req, res) {
  const data = propertyInput(req.body);
  if (!data) return res.status(400).json({ message: "Please fill all fields correctly" });
  done(res, (await properties.updateOne({ _id: req.objectId }, { $set: data })).matchedCount);
}
export async function deleteProperty(req, res) {
  await db.collection("favorites").deleteMany({ propertyId: req.params.id });
  done(res, (await properties.deleteOne({ _id: req.objectId })).deletedCount);
}
export async function getBookings(req, res) {
  res.json(await bookings.find().sort({ bookingDate: -1 }).toArray());
}
export async function getTransactions(req, res) {
  const result = await paged(bookings, req.query, { bookingDate: -1 });
  result.items = await Promise.all(result.items.map(async (b) => {
    const owner = ObjectId.isValid(b.ownerId) ? await users.findOne({ _id: new ObjectId(b.ownerId) }) : null;
    return { ...b, ownerName: owner?.name || "Not assigned" };
  }));
  res.json(result);
}


export async function getOwnerRequests(req, res) {
  res.json(await db.collection("ownerRequests").find().sort({ createdAt: -1 }).toArray());
}

export async function decideOwnerRequest(req, res) {
  const status = req.body?.status;
  const reason = String(req.body?.reason || "").trim().slice(0, 500);
  if (!["approved", "rejected"].includes(status) || (status === "rejected" && !reason))
    return res.status(400).json({ message: "Status and rejection reason are required" });

  const requests = db.collection("ownerRequests");
  const request = await requests.findOne({ _id: req.objectId, status: "pending" });
  if (!request) return res.status(404).json({ message: "Pending request not found" });

  if (status === "approved")
    await users.updateOne({ _id: new ObjectId(request.userId), role: "tenant" }, { $set: { role: "owner" } });

  await requests.updateOne({ _id: req.objectId }, { $set: { status, reason } });
  res.json({ message: status });
}