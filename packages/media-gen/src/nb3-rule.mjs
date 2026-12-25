// The one pricing rule of Nano Banana 3 on fal, used by the planner
// (fal-cost.ts) and the usage meter (tools/lib/usage-meter.mjs). Token
// counts by size and the prices beside them are read at
// https://fal.ai/models/google/nano-banana-3 (2026-12-22).
export const NB3_TOKENS = { "1K": 1120, "2K": 1680, "4K": 3780,
  "8K": 11340 };
export const TEXT_ALLOWANCE = 2000;
// High thinking is billed as output text. The maker states the price and
// no count: the most five of our own 2K runs billed was about 11,000
// (lab/landing-concepts/SPEND.md), so 12,000 is held.
export const HIGH_ALLOWANCE = 12000;
export const PICTURE_IN = 1120;

// these take 2K when no size is asked
const TWO_K = /\/(upsample|layer-decomposition|segment|dense-perception)$/;

/** Pictures a body sends in. */
export const picturesIn = (b) => (Array.isArray(b.image_urls)
  ? b.image_urls.length : 0)
  + ["image_url", "marked_image_url", "mask_url"].filter((k) => b[k]).length;

/** `{ out, text, input }` tokens of one call, or null for an unknown
 * size. `pictures` is the number sent in, else read from the body. */
export function nb3Tokens(endpoint, body, pictures = picturesIn(body)) {
  const size = body.resolution ?? (TWO_K.test(endpoint) ? "2K" : "1K");
  const each = NB3_TOKENS[String(size)];
  if (!each) return null;
  const layers = Array.isArray(body.layers) ? body.layers.length
    : typeof body.num_layers === "number" ? body.num_layers
      : /layer-decomposition$/.test(endpoint) ? 4 : undefined;
  const n = layers ?? (typeof body.num_images === "number"
    ? body.num_images : 1);
  const chars = typeof body.prompt === "string" ? body.prompt.length : 0;
  const text = body.thinking_level === "high" ? HIGH_ALLOWANCE
    : TEXT_ALLOWANCE;
  return { size, out: n * each, text,
    input: Math.ceil(chars / 4) + pictures * PICTURE_IN };
}
