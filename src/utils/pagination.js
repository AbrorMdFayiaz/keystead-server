export function getPagination(query, limit = 6) {
  const page = Math.max(1, parseInt(query.page) || 1);
  return { page, limit, skip: (page - 1) * limit };
}
