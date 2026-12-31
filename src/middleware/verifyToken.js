import { createRemoteJWKSet, jwtVerify } from "jose";

const issuer = process.env.CLIENT_URL;
const JWKS = createRemoteJWKSet(new URL(`${issuer}/api/auth/jwks`));

export async function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Unauthorized" });
  try {
    const { payload } = await jwtVerify(token, JWKS, { issuer, audience: issuer });
    req.userId = payload.sub;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}
