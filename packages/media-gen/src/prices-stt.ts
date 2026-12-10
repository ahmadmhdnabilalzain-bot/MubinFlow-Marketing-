// Speech to text prices, read on 2026-12-10.
// ElevenLabs Scribe v3: https://elevenlabs.io/pricing/api (USD 0.20 a
// hour). The API page (/docs/api-reference/speech-to-text/convert)
// adds 20% for key terms and 10% for speaker roles.
// Gemini Transcribe 1: https://ai.google.dev/gemini-api/docs/pricing
// (USD 1.25 per million input tokens, USD 7.50 per million output
// tokens; 25 audio tokens a second, from the same page).
import type { PriceTable } from "./prices";

const E = "https://elevenlabs.io/pricing/api";
const G = "https://ai.google.dev/gemini-api/docs/pricing";

/** Micros a second for Scribe: 200,000 micros an hour over 3,600. */
export const SCRIBE_PRICES: PriceTable = {
  provider: "elevenlabs", currency: "USD", readAt: "2026-12-10",
  rows: {
    "scribe_v3": { micros: 200_000 / 3600, unit: "second of audio",
      source: E, note: "USD 0.20 per hour; whether a part second is "
        + "rounded up: not stated" },
  },
};

/** Micros a token for Gemini Transcribe 1. */
export const GEMINI_STT_PRICES: PriceTable = {
  provider: "google", currency: "USD", readAt: "2026-12-10",
  rows: {
    "gemini-transcribe-1:in": { micros: 1.25, unit: "input token",
      source: `${G}#gemini-transcribe-1`,
      note: "USD 1.25 per million; 25 audio tokens a second" },
    "gemini-transcribe-1:out": { micros: 7.5, unit: "output token",
      source: `${G}#gemini-transcribe-1`, note: "USD 7.50 per million" },
  },
};

/** Audio tokens a second, from the Gemini pricing page. */
export const GEMINI_AUDIO_TOKENS_A_SECOND = 25;
/** Extra on the Scribe price when key terms are sent. */
export const SCRIBE_TERMS_SURCHARGE = 0.2;
