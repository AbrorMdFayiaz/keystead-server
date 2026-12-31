import { db } from "../db.js";

const rows = [
  ["Lakeside Garden Flat", "Dhanmondi", "Apartment", 32000],
  ["Banani Skyline Studio", "Banani", "Studio", 18000],
  ["Sonadanga Family House", "Khulna", "House", 22000],
  ["Gulshan Corner Suite", "Gulshan", "Apartment", 55000],
  ["Uttara Quiet Duplex", "Uttara", "Duplex", 41000],
  ["Nirala Courtyard Home", "Khulna", "House", 16000],
  ["Agrabad Harbour Loft", "Chattogram", "Studio", 20000],
  ["Zindabazar Tea House", "Sylhet", "House", 26000],
];

const col = db.collection("properties");

if (await col.countDocuments()) {
  console.log("Properties already exist, nothing added");
} else {
  await col.insertMany(rows.map(([title, location, type, rent]) => ({
    title, location, type, rent, rentType: "Monthly", bedrooms: 3, bathrooms: 2,
    images: [], status: "approved", createdAt: new Date(),
  })));
  console.log("Sample properties added");
}
process.exit(0);
