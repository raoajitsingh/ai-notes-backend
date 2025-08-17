// aiMock.js-->backend

function clip(str = "", n = 400) {
  return str.length > n ? str.slice(0, n) + "…" : str;
}

export function mockRunNoteTask({
  task,
  content,
  language = "en",
  mode = "lite",
}) {
  const head = `[MOCK ${mode.toUpperCase()}]`;
  const txt = (content || "").trim();

  switch (task) {
    case "summarize": {
      const parts = txt
        .split(/(?<=[.!?])\s+|\n+/g)
        .filter(Boolean)
        .slice(0, 5);
      const bullets = parts.length
        ? parts.map((p) => `• ${clip(p, 140)}`).join("\n")
        : "• (No content)";
      return `${head} Summary\n${bullets}`;
    }
    case "rewrite": {
      const cleaned = txt
        .replace(/\s+/g, " ")
        .replace(/\s([,.;:!?])/g, "$1")
        .trim();
      return `${head} Rewritten\n${clip(cleaned, 400)}`;
    }
    case "expand": {
      const base = clip(txt, 200);
      return `${head} Expansion\n${base}\n\nParagraph 1: Adds brief context.\n\nParagraph 2: Outlines next steps.`;
    }
    case "actions": {
      const items = txt
        .split(/(?<=[.!?])\s+|\n+/g)
        .map((s) => s.replace(/^\d+[\).\s-]*/, "").trim())
        .filter(Boolean)
        .slice(0, 6);
      if (!items.length) return `${head} Actions\n- Review note and add tasks`;
      return `${head} Actions\n${items.map((i) => `- ${i}`).join("\n")}`;
    }
    case "translate": {
      return `${head} Translated to ${language}\n${txt}`;
    }
    default:
      return `${head} Unknown task\n${clip(txt, 300)}`;
  }
}
