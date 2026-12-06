// Google's prices, read on 2026-12-06 from the Gemini API pricing page
// (https://ai.google.dev/gemini-api/docs/pricing, which answers from
// https://aistudio.google.com/docs/pricing). Paid tier, standard rate.
// Google bills these models by tokens: a dollar per million tokens is
// the same number as micros per token, so the rows are micros a token.
import type { PriceTable } from "./prices";

const P = "https://ai.google.dev/gemini-api/docs/pricing";

/** The Google table. */
export const GOOGLE_PRICES: PriceTable = {
  provider: "google", currency: "USD", readAt: "2026-12-06",
  rows: {
    "nano-banana-2.1:in": { micros: 1.5, unit: "input token",
      source: `${P}#gemini-nano-banana-2.1`,
      note: "USD 1.50 per million (text, image, video)" },
    "nano-banana-2.1:out-image": { micros: 30, unit: "image token",
      source: `${P}#gemini-nano-banana-2.1`,
      note: "USD 30.00 per million; 1K 1120 tokens, 2K 1680, 4K 3780" },
    "nano-banana-2.1:out-text": { micros: 7.5, unit: "text or thinking token",
      source: `${P}#gemini-nano-banana-2.1`,
      note: "USD 7.50 per million" },
    "omni-1.2-flash:in": { micros: 1.5, unit: "input token",
      source: `${P}#gemini-omni-1.2-flash`,
      note: "USD 1.50 per million (text, image, video)" },
    "omni-1.2-flash:out-video": { micros: 12, unit: "video token",
      source: `${P}#gemini-omni-1.2-flash`,
      note: "USD 12.00 per million; 5792 tokens a second at 720p" },
    "omni-1.2-flash:out-text": { micros: 9, unit: "text or thinking token",
      source: `${P}#gemini-omni-1.2-flash`, note: "USD 9.00 per million" },
  },
};

/** Output tokens one picture of a size consumes (the pricing page's
 * figures; the image page lists 2520 for 4K, the dearer is kept). */
export const IMAGE_TOKENS = { "1K": 1120, "2K": 1680, "4K": 3780 } as const;

/** Output tokens a second of film consumes, by resolution. */
export const FILM_TOKENS_PER_SECOND = {
  "360p": 1931, "720p": 5792, "1080p": 8688, "4k": 17376,
} as const;
