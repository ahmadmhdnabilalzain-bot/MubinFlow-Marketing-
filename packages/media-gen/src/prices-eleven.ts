// ElevenLabs' prices, read on 2026-12-06 from its API pricing page
// (https://elevenlabs.io/pricing/api). List prices, not a plan's.
import type { PriceTable } from "./prices";

const P = "https://elevenlabs.io/pricing/api";

/** The ElevenLabs table. Speech is micros a character, music micros a
 * minute. The page states no per-call billed figure in a response. */
export const ELEVEN_PRICES: PriceTable = {
  provider: "elevenlabs", currency: "USD", readAt: "2026-12-06",
  rows: {
    "eleven_v4": { micros: 80, unit: "character", source: P,
      note: "USD 0.08 per 1,000 characters; the pricing page gives "
        + "10,000 characters a request, the models page 100,000" },
    "eleven_v4_turbo": { micros: 40, unit: "character", source: P,
      note: "USD 0.04 per 1,000 characters; its request limit: not found" },
    "music": { micros: 150_000, unit: "minute", source: P,
      note: "USD 0.15 per minute; page states a 5 minute limit; "
        + "whether a part minute is rounded up: not stated" },
    "eleven_text_to_sound_v3": { micros: 120_000, unit: "minute",
      source: P, note: "USD 0.12 per minute; whether a part minute is "
        + "rounded up: not stated (a whole minute is assumed)" },
  },
};
