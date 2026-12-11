// Google's current prices, read on 2026-12-11 from the Gemini API
// pricing page (https://ai.google.dev/gemini-api/docs/pricing, which
// answers from https://aistudio.google.com/docs/pricing) and, for
// Veo 3.1, the Gemini platform pricing page
// (https://cloud.google.com/model-garden/pricing#veo). Paid tier,
// standard rate. Tokens are priced in micros a token (a dollar per
// million tokens is the same number).
import type { PriceTable } from "./prices";

const P = "https://ai.google.dev/gemini-api/docs/pricing";
const V = "https://cloud.google.com/model-garden/pricing#veo";
const UNIT = "the page says '1 count' and does not say a second";

/** The Nano Banana 3 and Veo 3.1 table. */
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
    "veo-3.1:video-audio-720p": { micros: 400_000, unit: "count",
      source: V, note: `USD 0.40; ${UNIT}` },
    "veo-3.1:video-audio-4k": { micros: 600_000, unit: "count",
      source: V, note: `USD 0.60; ${UNIT}` },
    "veo-3.1-fast:video-audio-720p": { micros: 100_000, unit: "count",
      source: V, note: `USD 0.10; ${UNIT}` },
    "veo-3.1-fast:video-audio-1080p": { micros: 120_000, unit: "count",
      source: V, note: `USD 0.12; ${UNIT}` },
    "veo-3.1-lite:video-audio-720p": { micros: 50_000, unit: "count",
      source: V, note: `USD 0.05; ${UNIT}` },
  },
};

/** Output tokens one Nano Banana 3 picture consumes, by size. */
export const NB3_IMAGE_TOKENS = {
  "1K": 1120, "2K": 1680, "4K": 3780, "8K": 11340,
} as const;
