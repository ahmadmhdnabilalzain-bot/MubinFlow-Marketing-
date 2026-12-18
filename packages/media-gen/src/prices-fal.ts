// fal.ai prices, read on 2026-12-06 from each model's own page under
// https://fal.ai/docs/model-api-reference/video-generation-api/. The
// pages give a price a second for the listed size; the queue answer
// gives billable units in a header "when the model reports them" and
// no price, so the cost of a call is by table. A price for another
// size, or a model whose page gives none, is not here.
import type { PriceTable } from "./prices";

const P = "https://fal.ai/docs/model-api-reference/video-generation-api/";
const M = "https://fal.ai/models/";
// Rows below with a model-page source were read on 2026-12-11 from the
// page's own price text (and the model list https://fal.ai/api/models).
// MiniMax H3, Happy Wan (Alibaba) and Bria film rows were added once
// the contract's hidden-name list held their names (see
// docs/benchmarks/makers/fal-gaps.md, read 2026-12-11).
const sec = (id: string, micros: number, note: string) =>
  ({ micros, unit: "second", source: `${M}${id}`, note });

/** The fal table: micros a second of film. */
export const FAL_PRICES: PriceTable = {
  provider: "fal", currency: "USD", readAt: "2026-12-06",
  rows: {
    "bytedance/seedance-2.0/text-to-video": { micros: 303_400,
      unit: "second", source: `${P}bytedance-seedance-2.0-text-to-video`,
      note: "720p with audio, USD 0.3034 a second; 480p: not found" },
    "bytedance/seedance-2.0/fast/text-to-video": { micros: 241_900,
      unit: "second", source: `${P}bytedance-seedance-2.0-text-to-video`,
      note: "720p fast with audio, USD 0.2419 a second" },
    "bytedance/seedance-2.5/image-to-video": sec(
      "bytedance/seedance-2.5/image-to-video", 473_000,
      "720p, roughly USD 0.4730 a second; 480p 0.2205, 1080p 1.164, 4K 1.840" ),
    "bytedance/seedance-2.5/flash/text-to-video": sec(
      "bytedance/seedance-2.5/flash/text-to-video", 302_400,
      "720p, roughly USD 0.3024 a second; 480p 0.1345" ),
    "fal-ai/veo3.1": sec("fal-ai/veo3.1", 400_000,
      "with audio, 720p or 1080p; silent 0.20; 4K 0.60 with, 0.40 silent" ),
    "fal-ai/veo3.1/fast": sec("fal-ai/veo3.1/fast", 150_000,
      "with audio, 720p or 1080p; silent 0.10; 4K 0.35 with, 0.30 silent" ),
    "fal-ai/veo3.1/lite": sec("fal-ai/veo3.1/lite", 50_000,
      "720p with audio; 720p silent 0.03; 1080p 0.08 with, 0.05 silent" ),
    "fal-ai/kling-video/v3/pro/text-to-video": sec(
      "fal-ai/kling-video/v3/pro/text-to-video", 168_000,
      "audio on; audio off 0.112; voice control 0.196" ),
    "kling/v4/text-to-video": sec("kling/v4/text-to-video", 157_000,
      "720p; 1080p 0.235, 4K 0.549; HDR adds 0.047 (1080p), 0.078 (4K)" ),
    "fal-ai/sync-lipsync/v3/image-to-video": sec(
      "fal-ai/sync-lipsync/v3/image-to-video", 133_300,
      "per output second; v3, v2/pro and react-1 pages state no price" ),
    "fal-ai/elevenlabs/speech-to-text/scribe-v2": sec(
      "fal-ai/elevenlabs/speech-to-text/scribe-v2", 134,
      "USD 0.008 a minute of audio, rounded up to a second's share; "
      + "keyterms add 30%, read 2026-12-18" ),
    "fal-ai/sync-lipsync/v2": sec("fal-ai/sync-lipsync/v2", 50_000,
      "the page states USD 3 a minute of video" ),
    "minimax/h3-max/text-to-video": sec("minimax/h3-max/text-to-video",
      80_000, "768p, USD 0.08 a second; other sizes: not recorded here" ),
    "alibaba/happy-wan/text-to-video": sec(
      "alibaba/happy-wan/text-to-video", 100_000,
      "720p, USD 0.10 a second; 480p 0.05, 1080p 0.20; prime 720p 0.14" ),
    // Wan 3.0 and Seedance 2.5 rows read on 2026-12-11 from the fal
    // catalogue (docs/benchmarks/makers/fal-catalogue.md); pages give
    // 480p, 720p and 1080p; the 720p row is held, 480p is not client work.
    "alibaba/wan-3.0/text-to-video": sec("alibaba/wan-3.0/text-to-video",
      100_000, "720p, USD 0.10 a second; 480p 0.05, 1080p 0.20" ),
    "alibaba/wan-3.0/image-to-video": sec("alibaba/wan-3.0/image-to-video",
      100_000, "720p, USD 0.10 a second; 480p 0.05, 1080p 0.20" ),
    "alibaba/wan-3.0-prime/text-to-video": sec(
      "alibaba/wan-3.0-prime/text-to-video", 140_000,
      "720p, USD 0.14 a second; 480p 0.068, 1080p 0.28" ),
    "alibaba/wan-3.0-prime/image-to-video": sec(
      "alibaba/wan-3.0-prime/image-to-video", 140_000,
      "720p, USD 0.14 a second; 480p 0.068, 1080p 0.28" ),
    "bytedance/seedance-2.5/reference-to-video": sec(
      "bytedance/seedance-2.5/reference-to-video", 473_000,
      "720p, roughly USD 0.4730 a second; 480p 0.2205, 1080p 1.164" ),
    "bytedance/seedance-2.5/us/text-to-video": sec(
      "bytedance/seedance-2.5/us/text-to-video", 473_000,
      "720p, roughly USD 0.4730 a second; 480p 0.2205" ),
    "bria/video/background-removal": sec("bria/video/background-removal",
      140_000, "USD 0.14 a second of film" ),
    "bytedance/seedream/v5.5/text-to-image": { micros: 30_000,
      unit: "picture", source: `${M}bytedance/seedream/v5.5/text-to-image`,
      note: "1K or 1.5K; 2K 0.0525, 4K 0.1185" },
    "fal-ai/bria/background/remove": { micros: 18_000, unit: "picture",
      source: `${M}fal-ai/bria/background/remove`,
      note: "without a prompt; with a prompt USD 0.03" },
    "fal-ai/seedvr/upscale/video": { micros: 1_000,
      unit: "megapixel of film (width x height x frames)",
      source: `${M}fal-ai/seedvr/upscale/video`,
      note: "USD 0.001 a megapixel" },
    "google/nano-banana-3:in": { micros: 1.764, unit: "input token",
      source: `${M}google/nano-banana-3`,
      note: "USD 1.764 per million, text and image" },
    "google/nano-banana-3:out-image": { micros: 35.294,
      unit: "image output token", source: `${M}google/nano-banana-3`,
      note: "USD 35.294 per million; Google direct is USD 30.00" },
    "google/nano-banana-3:out-text": { micros: 8.823,
      unit: "text or thinking token", source: `${M}google/nano-banana-3`,
      note: "USD 8.823 per million" },
  },
};
