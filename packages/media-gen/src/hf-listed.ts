// What the console lists and the pages for developers do not document,
// and what was looked for and not found. Read on 2026-12-06 from
// https://open.higgsfield.ai/explore (its model list, which the page
// loads from https://dash.higgsfield.ai/api/v2/catalog-models/) and
// https://docs.higgsfield.ai/docs/models.md. A listed model has no
// request schema in the pages read, so the adapter refuses it: the
// field names are not guessed. "contact_sales" is the console's own
// word for a model that needs an arrangement with the provider.
import type { HfListed, HfNotServed } from "./hf-types";

export const HF_LISTED: readonly HfListed[] = [
  { id: "sand/magi-2/text-to-video",
    name: "MAGI-2", maker: "Sand AI", kind: "film-words",
    state: "contact_sales", micros: 80_000,
    unit: "second", basis: "exact" },
  { id: "kling-video/v4.0/text-to-video",
    name: "Kling 4.0", maker: "Kling", kind: "film-words",
    state: "available", micros: 125_700,
    unit: "second", basis: "from" },
  { id: "kling-video/v4.0-flash/text-to-video",
    name: "Kling 4.0 Flash", maker: "Kling", kind: "film-words",
    state: "available", micros: 94_000,
    unit: "second", basis: "exact" },
  { id: "minimax/h3-highspeed/text-to-video",
    name: "MiniMax H3 Highspeed", maker: "MiniMax", kind: "film-words",
    state: "available", micros: 40_000,
    unit: "second", basis: "from" },
  { id: "higgsfield/genjutsu-light/motion-transfer/v1.0",
    name: "Genjutsu Light", maker: "Higgsfield", kind: "film-motion",
    state: "available", micros: 73_900,
    unit: "second", basis: "from" },
  { id: "higgsfield/ai-influencer",
    name: "AI Influencer", maker: "Higgsfield", kind: "picture",
    state: "available", micros: 50_000,
    unit: "picture", basis: "exact" },
  { id: "kling-image/v4.0/text-to-image",
    name: "Kling Image 4.0", maker: "Kling", kind: "picture",
    state: "available", micros: 63_000,
    unit: "picture", basis: "from" },
  { id: "bytedance/seedream/v5.0/pro/text-to-image",
    name: "Seedream 5.0 Pro", maker: "ByteDance", kind: "picture",
    state: "available", micros: 54_000,
    unit: "picture", basis: "from" },
  { id: "minimax/h3-lite/text-to-video",
    name: "MiniMax H3 Lite", maker: "MiniMax", kind: "film-words",
    state: "available", micros: 25_000,
    unit: "second", basis: "from" },
];

const NOT_IN = "not in the console's model list or the pages for "
  + "developers, read on 2026-12-06";

/** Named by the owner or by a ranking; the interface does not serve
 * them under these names. Marketing Studio Image's "2.5 Flare" and
 * "2.5 Sunburst" are served, and its page does not say they are GPT
 * Image; the Ads Studio page says its renderer is GPT Image 2.5 Flare. */
export const HF_NOT_SERVED: readonly HfNotServed[] = [
  { name: "GPT Image 2.6", looked: "GPT Image, Sunburst, Flare",
    said: `${NOT_IN}; only "2.5 Flare" and "2.5 Sunburst" are listed` },
  { name: "Seedream 5.5", looked: "Seedream, ByteDance",
    said: "the console lists Seedream 5.0 Pro only; 5.5 is named by "
      + "the study from the connector's catalogue, read on 2026-12-11" },
  { name: "Nano Banana 3", looked: "Nano Banana, Gemini, Google",
    said: "not in the console's model list or the pages for "
      + "developers, read on 2026-12-11" },
  { name: "Nano Banana 2.1", looked: "Nano Banana, Gemini, Google",
    said: NOT_IN },
  { name: "Gemini Omni Flash 1.2", looked: "Omni, Gemini, Google",
    said: NOT_IN },
  { name: "FLUX 3 and FLUX 3.1", looked: "FLUX, Black Forest Labs",
    said: NOT_IN },
  { name: "MAI-Image-2.7", looked: "MAI, Microsoft", said: NOT_IN },
  { name: "Speech to camera", looked: "avatar, lip sync, talking",
    said: "no workflow of this kind in the pages for developers" },
  { name: "Enlargement", looked: "upscale, enlarge, super resolution",
    said: "no workflow of this kind in the pages for developers" },
];
