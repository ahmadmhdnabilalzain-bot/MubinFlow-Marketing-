// The smallest reader the intake needs: plain text, Markdown and CSV
// are read as text; every other kind is said to be unsupported, so it
// is kept out and the client is told, never guessed at. A reader of
// PDFs and pictures joins here when the product has one.
import type { MarketingIntakeReader } from "@payroll/marketing/marketing";

const TEXT = new Set(["txt", "md", "csv"]);

/** Reads text files; nothing else. */
export const reader: MarketingIntakeReader = async (i) => {
  if (!TEXT.has(i.extension.toLowerCase())) {
    return { ok: false, reason: "unsupported" };
  }
  try {
    const text = new TextDecoder("utf-8", { fatal: true })
      .decode(i.bytes);
    return text.trim() === "" ? { ok: false, reason: "unreadable" }
      : { ok: true, text };
  } catch { return { ok: false, reason: "unreadable" }; }
};
