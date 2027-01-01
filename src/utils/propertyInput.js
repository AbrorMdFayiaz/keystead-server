const text = (v) => String(v ?? "").trim().slice(0, 2000);
const list = (v) => text(v).split(",").map((s) => s.trim()).filter(Boolean);

// Picks only allowed fields, so nobody can send their own status or ownerId
export function propertyInput(b = {}) {
  const data = {
    title: text(b.title), description: text(b.description), location: text(b.location),
    type: text(b.type), rent: Number(b.rent), rentType: text(b.rentType),
    bedrooms: Number(b.bedrooms), bathrooms: Number(b.bathrooms), size: Number(b.size),
    amenities: list(b.amenities), extraFeatures: list(b.extraFeatures),
    images: list(b.images).filter((u) => /^https?:\/\//.test(u)),
  };
  const valid = data.title && data.location &&
    ["Apartment", "House", "Studio", "Duplex"].includes(data.type) &&
    ["Monthly", "Weekly", "Daily"].includes(data.rentType) &&
    data.rent > 0 && data.bedrooms >= 0 && data.bathrooms >= 0 && data.size > 0;
  return valid ? data : null;
}
