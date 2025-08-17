//routes/testAi.js-->backend

import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { runNoteTask } from "../lib/aiClient.js";

const router = Router();

// light rate-limit so  don't burn credits by accident
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
});

const bodySchema = z.object({
  text: z.string().optional(), // custom test text
  mode: z.enum(["lite", "detailed"]).optional(), // toggle cost
  task: z
    .enum(["summarize", "rewrite", "expand", "actions", "translate"])
    .optional()
    .default("summarize"),
  language: z.string().optional(), // for translate task
});

// POST /api/test-ai
router.post("/", limiter, async (req, res) => {
  try {
    const { text, mode = "lite", task, language } = bodySchema.parse(req.body);

    // default sample content if none provided
    const sample =
      text?.trim() ||
      `
AI Notes connectivity test.
- This should return a short response.
- Mode: ${mode}.
- Task: ${task}.
    `.trim();

    const result = await runNoteTask({
      task,
      content: sample,
      language: language || "en",
      mode,
    });

    res.json({
      ok: true,
      usingMock: String(process.env.MOCK_AI).toLowerCase() === "true",
      mode,
      task,
      result,
    });
  } catch (e) {
    console.error("[/api/test-ai] error:", e?.message || e);
    res.status(400).json({
      ok: false,
      error: e?.message || "Test AI failed",
      hint: "Check OPENAI_API_KEY in backend .env and ensure MOCK_AI=false to call real API.",
    });
  }
});

export default router;
