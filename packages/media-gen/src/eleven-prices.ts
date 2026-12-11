// Prices for the ElevenLabs calls that `prices-eleven.ts` does not
// hold, re-read on 2026-12-11 from https://elevenlabs.io/pricing/api
// (Voice Isolator and Voice Changer USD 0.12 a minute, Dubbing v1
// USD 0.33 with a watermark and USD 0.50 without, Dubbing v2 USD
// 2.20; the FAQ says billing is per source minute per target
// language). List prices, not a plan's. The page does not say whether
// a part minute is rounded up: a whole minute is assumed, so an
// estimate is never low. `dubbing_v1` holds the no-watermark rate so
// that it is never low; the watermarked rate has its own row.
// A dub also "incurs a minimum charge of one language"
// when its project is created (/docs/api-reference/dubbing/
// create-project.md).
import type { PriceTable } from "./prices";

const P = "https://elevenlabs.io/pricing/api";
const NOTE = "whether a part minute is rounded up: not stated (a whole "
  + "minute is assumed)";

export const ELEVEN_MORE_PRICES: PriceTable = {
  provider: "elevenlabs", currency: "USD", readAt: "2026-12-11",
  rows: {
    "voice_isolation": { micros: 120_000, unit: "minute", source: P,
      note: `USD 0.12 per minute; ${NOTE}` },
    "voice_changer": { micros: 120_000, unit: "minute", source: P,
      note: `USD 0.12 per minute, confirmed 2026-12-11; ${NOTE}` },
    "dubbing_v1": { micros: 500_000, unit: "minute", source: P,
      note: `USD 0.50 per source minute per language, no watermark; `
        + NOTE },
    "dubbing_v1_watermark": { micros: 330_000, unit: "minute", source: P,
      note: `USD 0.33 per source minute per language, watermarked; ${NOTE}` },
    "dubbing_v2": { micros: 2_200_000, unit: "minute", source: P,
      note: `USD 2.20 per minute; ${NOTE}` },
  },
};
