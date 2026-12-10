// Prices for the ElevenLabs calls that `prices-eleven.ts` does not
// hold, read on 2026-12-10 from https://elevenlabs.io/pricing/api (the
// "Voice Isolator" $0.12 per minute, "Voice Changer" $0.12 per minute,
// "Dubbing v1" $0.33 per minute and "Dubbing v2" $2.20 per minute
// cards). List prices, not a plan's. The page does not say whether a
// part minute is rounded up: a whole minute is assumed, so an estimate
// is never low. A dub also "incurs a minimum charge of one language"
// when its project is created (/docs/api-reference/dubbing/
// create-project.md).
import type { PriceTable } from "./prices";

const P = "https://elevenlabs.io/pricing/api";
const NOTE = "whether a part minute is rounded up: not stated (a whole "
  + "minute is assumed)";

export const ELEVEN_MORE_PRICES: PriceTable = {
  provider: "elevenlabs", currency: "USD", readAt: "2026-12-10",
  rows: {
    "voice_isolation": { micros: 120_000, unit: "minute", source: P,
      note: `USD 0.12 per minute; ${NOTE}` },
    "voice_changer": { micros: 120_000, unit: "minute", source: P,
      note: `USD 0.12 per minute; ${NOTE}` },
    "dubbing_v1": { micros: 330_000, unit: "minute", source: P,
      note: `USD 0.33 per minute; ${NOTE}` },
    "dubbing_v2": { micros: 2_200_000, unit: "minute", source: P,
      note: `USD 2.20 per minute; ${NOTE}` },
  },
};
