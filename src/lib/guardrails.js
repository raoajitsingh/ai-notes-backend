//guardrails.js-->backend

import rateLimit from "express-rate-limit";
import crypto from "crypto";

// Per-IP rate limit to cap accidental spend
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 min
  max: 6, // 6 AI calls/min
  standardHeaders: true,
  legacyHeaders: false,
});

// Hash input for caching key
export function hashText(text, mode = "sha256") {
  return crypto.createHash(mode).update(text).digest("hex");
}

// Trim note to cap tokens
export function clampContent(str, maxChars = 2500) {
  if (!str) return "";
  return str.length > maxChars ? str.slice(0, maxChars) : str;
}
