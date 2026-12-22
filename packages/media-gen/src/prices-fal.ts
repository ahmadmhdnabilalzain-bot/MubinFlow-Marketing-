// fal.ai's prices for the three allowed models, read on 2026-12-18
// from each model's page (https://fal.ai/models/<endpoint>): Muse
// Video 2.0 USD 0.08 a second, charged on every input film second
// as well as the new ones; Happy Wan USD 0.05, 0.10 and 0.20 a
// second at 480p, 720p and 1080p, input and reference film seconds
// charged at the output tier (a 50 per cent offer to 2027-01-14 is
// not counted: the table is the list price); Nano Banana 3 by tokens:
// input USD 1.764, output text and reasoning USD 8.82 and output
// image USD 35.294 a million (the page says the total varies with the
// input, size, reasoning and cutouts). The page gives no figure for
// the input tokens one picture costs, so an allowance is used.
import type { PriceTable } from "./prices";

const P = "https://fal.ai/models/";

export const FAL_PRICES: PriceTable = {
  provider: "fal", currency: "USD", readAt: "2026-12-18",
  rows: {
    "muse-video-2:second": { micros: 80_000, unit: "second of film",
      source: `${P}meta/muse-video-2/text-to-video`,
      note: "USD 0.08 a second generated; input film seconds the same" },
    "alibaba/happy-wan:480p": { micros: 50_000, unit: "second of film",
      source: `${P}alibaba/happy-wan/text-to-video`,
      note: "USD 0.05 a second at 480p" },
    "alibaba/happy-wan:720p": { micros: 100_000, unit: "second of film",
      source: `${P}alibaba/happy-wan/text-to-video`,
      note: "USD 0.10 a second at 720p" },
    "alibaba/happy-wan:1080p": { micros: 200_000, unit: "second of film",
      source: `${P}alibaba/happy-wan/text-to-video`,
      note: "USD 0.20 a second at 1080p; half off to 2027-01-14, not used" },
    "fal-ai/elevenlabs/speech-to-text/scribe-v2": { micros: 134,
      unit: "second", source: `${P}fal-ai/elevenlabs/speech-to-text/scribe-v2`,
      note: "USD 0.008 a minute of audio, rounded up to a second's share; "
        + "keyterms add 30%, read 2026-12-18" },
    "fal-ai/hunyuan-3d/v3.1/pro/image-to-3d": { micros: 375_000,
      unit: "generation (Normal, one image)",
      source: `${P}fal-ai/hunyuan-3d/v3.1/pro/image-to-3d`,
      note: "USD 0.375 a generation; multi-view adds USD 0.15, a custom "
        + "face count USD 0.15; read 2026-12-20 (LEDGER 4tl pilot)" },
    "fal-ai/elevenlabs/tts/eleven-v3": { micros: 100, unit: "character",
      source: `${P}fal-ai/elevenlabs/tts/eleven-v3`,
      note: "USD 0.1 per 1000 characters, read 2026-12-20 (speech route)" },
    "fal-ai/elevenlabs/dubbing": { micros: 10_000, unit: "second of film",
      source: `${P}fal-ai/elevenlabs/dubbing`,
      note: "USD 0.6 a minute (page billing unit: minutes), counted by "
        + "the second, read 2026-12-20" },
    "blackforestlabs/flux-3.1:1k": { micros: 30000, unit: "picture",
      source: `${P}blackforestlabs/flux-3.1/text-to-image`,
      note: "USD 0.03 at 1k, read 2026-12-22" },
    "blackforestlabs/flux-3.1:2k": { micros: 60000, unit: "picture",
      source: `${P}blackforestlabs/flux-3.1/text-to-image`,
      note: "USD 0.06 at 2k, read 2026-12-22" },
    "blackforestlabs/flux-3.1:4k": { micros: 280000, unit: "picture",
      source: `${P}blackforestlabs/flux-3.1/text-to-image`,
      note: "USD 0.28 at 4k, read 2026-12-22" },
    "meta/muse-image-2:image": { micros: 10000, unit: "picture",
      source: `${P}meta/muse-image-2`,
      note: "USD 0.01 a picture, read 2026-12-22" },
    "google/nano-banana-3:in": { micros: 1.764, unit: "input token",
      source: `${P}google/nano-banana-3`, note: "USD 1.764 a million" },
    "google/nano-banana-3:out-text": { micros: 8.82,
      unit: "text or reasoning token", source: `${P}google/nano-banana-3`,
      note: "USD 8.82 a million" },
    "google/nano-banana-3:out-image": { micros: 35.294,
      unit: "image token", source: `${P}google/nano-banana-3`,
      note: "USD 35.294 a million; 1K 1120 tokens, 2K 1680, 4K 3780, "
        + "8K 11340 (Google's figures)" },
  },
};

/** Output tokens one Nano Banana 3 picture takes, by size. */
export const FAL_IMAGE_TOKENS: Record<string, number> =
  { "1K": 1120, "2K": 1680, "4K": 3780, "8K": 11340 };
