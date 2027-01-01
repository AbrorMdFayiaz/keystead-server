import { db } from "../../db.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { getPagination } from "../utils/pagination.js";

const properties = db.collection("properties");

export async function getFeatured(req, res) {
  const items = await properties.find({ status: "approved" }).sort({ createdAt: -1 }).limit(6).toArray();
  res.json(items);
}

export async function getProperties(req, res) {
  const { location, type, minPrice, maxPrice, sort } = req.query;
  const filter = { status: "approved" };

  if (location) filter.location = { $regex: escapeRegex(String(location)), $options: "i" };
  if (type) filter.type = String(type);
  if (Number(minPrice) || Number(maxPrice)) {
    filter.rent = {};
    if (Number(minPrice)) filter.rent.$gte = Number(minPrice);
    if (Number(maxPrice)) filter.rent.$lte = Number(maxPrice);
  }

  const order = sort === "low" ? { rent: 1 } : sort === "high" ? { rent: -1 } : { createdAt: -1 };
  const { page, limit, skip } = getPagination(req.query);

  const [items, total] = await Promise.all([
    properties.find(filter).sort({ ...order, _id: 1 }).skip(skip).limit(limit).toArray(),
    properties.countDocuments(filter),
  ]);
  res.json({ items, page, totalPages: Math.max(1, Math.ceil(total / limit)) });
}

export async function getProperty(req, res) {
  const item = await properties.findOne({ _id: req.objectId, status: "approved" });
  if (!item) return res.status(404).json({ message: "Property not found" });
  res.json(item);
}
