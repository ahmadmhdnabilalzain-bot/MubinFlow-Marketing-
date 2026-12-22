// What a fal operation costs, from the table, rounded up. Film is by
// the second (input film seconds included); a picture is by tokens.
import { FAL_ENDPOINTS } from "./fal-ops";
import { priceOf } from "./prices";
import { FAL_IMAGE_TOKENS, FAL_PRICES } from "./prices-fal";

/** What the caller knows that the body does not carry. */
export type CostFacts = {
  /** Seconds of input and reference film, as the endpoint bills them. */
  inputSeconds?: number;
  /** Pictures sent in; each is given an input allowance. */
  inputPictures?: number;
};

const TEXT_ALLOWANCE = 2000;
const PICTURE_IN = 1120;

const num = (v: unknown, d: number) => typeof v === "number" ? v : d;

/** Micros for one operation, or the reason there is no figure. */
export function falCost(endpoint: string, body: Record<string, unknown>,
  f: CostFacts = {}): number | string {
  const ep = FAL_ENDPOINTS[endpoint];
  if (!ep) return `no price for ${endpoint}: not an allowed endpoint`;
  const T = FAL_PRICES;
  if (ep.model === "muse_video_2_0") {
    const out = num(body.duration, 5);
    return priceOf(T, "muse-video-2:second",
      out + (f.inputSeconds ?? 0));
  }
  if (ep.model === "happy_wan") {
    const tier = String(body.resolution ?? "1080p");
    const out = body.duration === null ? 45 : num(body.duration,
      ep.fn === "edit-video" ? f.inputSeconds ?? 5 : 5);
    const secs = ep.fn === "edit-video" ? out
      : out + (f.inputSeconds ?? 0);
    const row = `alibaba/happy-wan:${tier}`;
    return T.rows[row] ? priceOf(T, row, secs)
      : `no price for Happy Wan at ${tier}`;
  }
  if (ep.model === "flux_3_1") {
    const row = `blackforestlabs/flux-3.1:${String(
      body.resolution ?? "1k")}`;
    return T.rows[row] ? priceOf(T, row, 1) : `no price for ${row}`;
  }
  if (ep.model === "muse_image_2") {
    return priceOf(T, "meta/muse-image-2:image", num(body.num_images, 1));
  }
  const tokens = FAL_IMAGE_TOKENS[String(body.resolution ?? "1K")];
  if (!tokens) return `no token count for ${String(body.resolution)}`;
  const n = layerCount(body) ?? num(body.num_images, 1);
  const chars = typeof body.prompt === "string" ? body.prompt.length : 0;
  const pics = (f.inputPictures ?? 0) * PICTURE_IN;
  const nin = Math.ceil(chars / 4) + pics;
  return Math.ceil(priceOf(T, "google/nano-banana-3:out-image", n * tokens)
    + priceOf(T, "google/nano-banana-3:out-text", TEXT_ALLOWANCE)
    + priceOf(T, "google/nano-banana-3:in", nin) - 1e-9);
}

function layerCount(b: Record<string, unknown>): number | undefined {
  if (Array.isArray(b.layers)) return b.layers.length;
  return typeof b.num_layers === "number" ? b.num_layers : undefined;
}
