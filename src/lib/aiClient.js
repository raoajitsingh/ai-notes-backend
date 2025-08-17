// aiClient.js-->backend

import OpenAI from "openai";
import { mockRunNoteTask } from "./aiMock.js";

const useMock = String(process.env.MOCK_AI).toLowerCase() === "true";

// Create client or Mock
let openai = null;
if (!useMock) {
  if (!process.env.OPENAI_API_KEY) {
    console.warn(
      "[AI] OPENAI_API_KEY is missing and MOCK_AI is false. Falling back to mock."
    );
  } else {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
}

// clamp note content to control spend
function clampContent(text = "", limit = 2500) {
  const str = String(text);
  if (str.length <= limit) return str;
  return str.slice(0, limit) + "\n\n…(truncated)";
}

// Build a simple prompt per task
function buildPrompt(task, content, language) {
  switch (task) {
    case "summarize":
      return `Summarize the note into up to 5 concise bullet points:\n\n---\n${content}`;
    case "rewrite":
      return `Rewrite the note to be clearer and more concise. Preserve meaning:\n\n---\n${content}`;
    case "expand":
      return `Expand the note into 2–3 short, informative paragraphs:\n\n---\n${content}`;
    case "actions":
      return `Extract 3–6 actionable to-dos from the note. Use a simple list:\n\n---\n${content}`;
    case "translate":
      return `Translate the following note into ${language}:\n\n---\n${content}`;
    default:
      return `Summarize the following:\n\n---\n${content}`;
  }
}

export async function runNoteTask({
  task,
  content,
  language = "en",
  mode = "lite",
}) {
  // In mock mode, or if no key, return mock
  if (useMock || !openai) {
    return mockRunNoteTask({ task, content, language, mode });
  }

  // Control cost via mode
  const maxTokens = mode === "detailed" ? 600 : 200;
  const temperature = mode === "detailed" ? 0.5 : 0.2;
  const maxChars = mode === "detailed" ? 4000 : 2500;

  const safeContent = clampContent(content, maxChars);
  const system = `You are a concise writing assistant. Prefer brevity and clarity.`;
  const user = buildPrompt(task, safeContent, language);

  const res = await openai.responses.create({
    model: "gpt-4o-mini",
    input: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    max_output_tokens: maxTokens,
    temperature,
  });

  const text =
    res.output_text ??
    res.choices?.[0]?.message?.content ??
    (Array.isArray(res.output)
      ? res.output
          .map((o) => o.content?.[0]?.text)
          .filter(Boolean)
          .join("\n")
      : "") ??
    "";

  return String(text || "").trim();
}

export { buildPrompt, clampContent };
