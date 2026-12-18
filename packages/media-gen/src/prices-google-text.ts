// Gemini and Nano Banana prices for the usage gateway, read again on
// 2026-12-16 with the tool `tools/web.mjs` failing (its page showed
// "Page Not Found") and the page read through the Firecrawl scrape of
// https://aistudio.google.com/docs/pricing instead, which is where
// https://ai.google.dev/gemini-api/docs/pricing answers from. Paid
// tier, standard rate. A dollar per million tokens is the same number
// as micros per token. Gemini 3.8 Flash is half price until
// 2026-12-31 and doubles on 2027-01-01: the row holds the dearer, so
// an estimate is never low after the change.
import type { PriceTable } from "./prices";

const P = "https://aistudio.google.com/docs/pricing";
const row = (id: string, micros: number, unit: string, note: string) =>
  ({ micros, unit, source: `${P}#${id}`, note });

/** The Google rows the gateway uses, as read on 2026-12-16. */
export const GOOGLE_USAGE_PRICES: PriceTable = {
  provider: "google", currency: "USD", readAt: "2026-12-16",
  rows: {
    "gemini-4-carbon:in": row("gemini-4-carbon", 4, "input token",
      "USD 4.00 per million"),
    "gemini-4-carbon:out": row("gemini-4-carbon", 20, "output token",
      "USD 20.00 per million, thinking tokens included"),
    "gemini-4-carbon:cached": row("gemini-4-carbon", 0.2,
      "cached input token", "USD 0.20 per million, implicit caching "
      + "only; read 2026-12-16"),
    "gemini-4-neon:cached": row("gemini-4-neon", 0.15,
      "cached input token", "USD 0.15 per million, implicit caching "
      + "only; read 2026-12-16"),
    "gemini-3.8-flash:cached": row("gemini-3.8-flash", 0.15,
      "cached input token", "USD 0.075 per million to 2026-12-31, "
      + "USD 0.15 from 2027-01-01 (the dearer is held)"),
    "gemini-4-neon:in": row("gemini-4-neon", 3, "input token",
      "USD 3.00 per million"),
    "gemini-4-neon:out": row("gemini-4-neon", 15, "output token",
      "USD 15.00 per million, thinking tokens included"),
    "gemini-3.8-flash:in": row("gemini-3.8-flash", 1.5, "input token",
      "USD 0.75 per million to 2026-12-31, USD 1.50 from 2027-01-01"),
    "gemini-3.8-flash:out": row("gemini-3.8-flash", 7.5, "output token",
      "USD 3.75 per million to 2026-12-31, USD 7.50 from 2027-01-01"),
    "nano-banana-3:in": row("gemini-nano-banana-3", 1.5, "input token",
      "USD 1.50 per million (text, image, video)"),
    "nano-banana-3:out-image": row("gemini-nano-banana-3", 30,
      "image token", "USD 30.00 per million; 1K 1120 tokens, 8K 11340"),
    "nano-banana-3:out-text": row("gemini-nano-banana-3", 7.5,
      "text or thinking token", "USD 7.50 per million"),
    "gemini-nano-banana-3:in": row("gemini-nano-banana-3", 1.5,
      "input token", "USD 1.50 per million (text, image, video)"),
    "gemini-nano-banana-3:out-image": row("gemini-nano-banana-3", 30,
      "image token", "USD 30.00 per million; 1K 1120 tokens, 8K 11340"),
    "gemini-nano-banana-3:out-text": row("gemini-nano-banana-3", 7.5,
      "text or thinking token", "USD 7.50 per million"),
    "nano-banana-2.1:in": row("gemini-nano-banana-2.1", 1.5,
      "input token", "USD 1.50 per million (text, image, video)"),
    "nano-banana-2.1:out-image": row("gemini-nano-banana-2.1", 30,
      "image token", "USD 30.00 per million; 1K 1120 tokens"),
    "nano-banana-2.1:out-text": row("gemini-nano-banana-2.1", 7.5,
      "text or thinking token", "USD 7.50 per million"),
  },
};
