// Google's current prices, read on 2026-12-11 from the Gemini API
// pricing page (https://ai.google.dev/gemini-api/docs/pricing, which
// answers from https://aistudio.google.com/docs/pricing). Paid tier,
// standard rate. Tokens are priced in micros a token (a dollar per
// million tokens is the same number).
import type { PriceTable } from "./prices";

const P = "https://ai.google.dev/gemini-api/docs/pricing";

/** The Nano Banana 3 table (LEDGER 4pc). */
export const GOOGLE_CURRENT_PRICES: PriceTable = {
  provider: "google", currency: "USD", readAt: "2026-12-11",
  rows: {
    "nano-banana-3:in": { micros: 1.5, unit: "input token",
      source: `${P}#gemini-nano-banana-3`,
      note: "USD 1.50 per million (text, image, video)" },
    "nano-banana-3:out-image": { micros: 30, unit: "image token",
      source: `${P}#gemini-nano-banana-3`,
      note: "USD 30.00 per million; 1K 1120 tokens, 2K 1680, 4K 3780, "
        + "8K 11340" },
    "nano-banana-3:out-text": { micros: 7.5, unit: "text or thinking token",
      source: `${P}#gemini-nano-banana-3`, note: "USD 7.50 per million" },
  },
};

/** Output tokens one Nano Banana 3 picture consumes, by size. */
export const NB3_IMAGE_TOKENS = {
  "1K": 1120, "2K": 1680, "4K": 3780, "8K": 11340,
} as const;
