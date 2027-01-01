export function getMe(req, res) {
  const { name, email, image, role } = req.user;
  res.json({ name, email, image, role });
}
