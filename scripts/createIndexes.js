import { db } from "../db.js";

await db.collection("bookings").createIndex({ sessionId: 1 }, { unique: true });
await db.collection("favorites").createIndex({ userId: 1, propertyId: 1 }, { unique: true });
console.log("Indexes created");
process.exit(0);
