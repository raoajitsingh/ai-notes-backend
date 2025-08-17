// routes/ai.js-->backend

import { Router } from "express";
import rateLimit from "express-rate-limit";
import crypto from "crypto";
import { z } from "zod";
import { runNoteTask, clampContent } from "../lib/aiClient.js";

// Simple in-memory cache
const CACHE = new Map();
const TTL_MS = 5 * 60 * 1000; // 5 minutes

function hashText(s) {
  return crypto.createHash("sha256").update(s).digest("hex").slice(0, 32);
}
function cacheGet(key) {
  const hit = CACHE.get(key);
  if (!hit) return null;
  if (Date.now() > hit.exp) {
    CACHE.delete(key);
    return null;
  }
  return hit.val;
}
function cacheSet(key, val) {
  CACHE.set(key, { val, exp: Date.now() + TTL_MS });
}

// Rate limit the AI endpoint (cheap safety)
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 6, // 6 calls / minute per IP
  standardHeaders: true,
  legacyHeaders: false,
});

const bodySchema = z.object({
  task: z.enum(["summarize", "rewrite", "expand", "actions", "translate"]),
  content: z.string().min(1),
  language: z.string().optional(),
  mode: z.enum(["lite", "detailed"]).optional(),
});

const router = Router();

router.post("/", aiLimiter, async (req, res) => {
  try {
    const {
      task,
      content,
      language,
      mode = "lite",
    } = bodySchema.parse(req.body);

    // Clamp input based on mode
    const limit = mode === "detailed" ? 4000 : 2500;
    const safeContent = clampContent(content, limit);

    // Cache key includes task, mode, language, and content hash
    const key = `${task}:${mode}:${language || "en"}:${hashText(safeContent)}`;
    const cached = cacheGet(key);
    if (cached) return res.json({ cached: true, result: cached });

    const result = await runNoteTask({
      task,
      content: safeContent,
      language,
      mode,
    });
    cacheSet(key, result);
    res.json({ cached: false, result });
  } catch (e) {
    // OpenAI errors
    const msg = e?.message || "AI error";
    console.error("[/api/ai] error:", msg);
    res.status(400).json({ error: msg });
  }
});

export default router;
