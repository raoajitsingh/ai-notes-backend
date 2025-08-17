// auth.js-->backend

import jwt from "jsonwebtoken";

export function auth(req, res, next) {
  // Accept either cookie or Authorization header
  let token = req.cookies?.token;
  if (!token && req.headers.authorization?.startsWith("Bearer "))
    token = req.headers.authorization.split(" ")[1];

  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}
