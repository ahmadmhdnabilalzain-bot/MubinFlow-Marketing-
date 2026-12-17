// Pictures from Google's Nano Banana 3 (`gemini-nano-banana-3`).
// Written from https://ai.google.dev/gemini-api/docs/image-generation
// and /docs/pricing, read on 2026-12-11. The page says: sizes 1K, 2K,
// 4K and 8K (upper-case K; 8K needs v1beta and a client timeout of
// 300 seconds or more); 14 ratios; thinking minimal, medium (default)
// or high; up to 14 reference pictures (10 objects, 4 characters);
// `response_format.background` auto, transparent (png only) or opaque;
// hard-mask edits tag a base image and a mask; `image_config.task`
// "upscale" takes 1 to 14 images and no text; every picture carries a
// SynthID watermark; `max_output_tokens` is not supported.
// Read again on 2026-12-16 with https://docs.cloud.google.com/gemini/
// platform/models/gemini/nano-banana-3 and the pages it links
// (mask-edit-images, svg-layering). They say: layer decomposition is
// no task field but a request of words: one source picture in `input`,
// the ratio matched, `mime_type` "image/png", `background` unset or
// auto, 3 to 6 layers named in the prompt, a client timeout of 300
// seconds or more; the layers come back as several image blocks in
// order, layer 0 the inpainted background, each billed as one picture.
// A mask edit takes at most one base and one mask; with two or more
// pictures beside the mask the base alone is tagged and the others
// stay untagged references; it is 2K at most and joins no task. A
// layered SVG is single-turn, 1K or 2K, thinking medium by default,
// and comes as [svg, png preview]. NOT found: a layered SVG from a
// reference picture in the Interactions spelling (the Cloud page shows
// it for generateContent only), so it stays refused.
// It does not say: how Arabic lettering renders (Arabic, ar-EG, is
// listed as a best-performance language), or the input tokens one
// reference picture costs in a generation (an allowance is used).
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { refuseArabic } from "./arabic-guard";
import { charged, providerWords, refuse } from "./answer";
import {
  createInteraction, failedWords, findContent, usageCost, type Rates,
} from "./google-common";
import { nb3Images, type Nb3Image } from "./google-current-out";
import {
  MAX_REFERENCES, nb3Outputs, nb3Refusal, pickNb3Size,
  type Nb3Options, type Thinking, type Tier,
} from "./google-current-rules";
import {
  GOOGLE_CURRENT_PRICES, NB3_IMAGE_TOKENS,
} from "./prices-google-current";
import { priceOf } from "./prices";
import type { CallContext, MediaAdapter, Made } from "./types";

export { nb3Refusal, pickNb3Size };
export type { Nb3Options, Thinking, Tier };
export const NB3_MODEL = "gemini-nano-banana-3";
const MARK = "SynthID watermark, as Google states for every picture";
const TEXT_ALLOWANCE = 2000;
const REFERENCE_ALLOWANCE = 1120;
/** Seconds a call may need: a layer split or layered svg takes
 * minutes, as does 4K (the page's own words). */
const LONG_MS = 300_000;

/** What `generate` returns for a call of several pictures: the usual
 * `made` (the first picture) and every picture, in order. */
export type Nb3Made = Made;

/** The request body, as the page shows it. */
export function nb3Body(o: Nb3Options): object {
  const fmt: Record<string, string> = { type: "image" };
  if (o.ratio) fmt.aspect_ratio = o.ratio;
  if (o.tier) fmt.image_size = o.tier;
  if (o.mime) fmt.mime_type = o.mime;
  if (o.background) fmt.background = o.background;
  const masked = o.refs.some((x) => x.role === "mask");
  const base = o.refs.find((x) => x.role === "base")
    ?? o.refs.find((x) => x.role !== "mask");
  const input: object[] = o.refs.map((x) => ({ type: "image",
    mime_type: x.mime, data: x.data,
    ...(masked && (x.role === "mask" || x === base)
      ? { annotations: [{ type: "image_metadata",
        reference_type: x.role === "mask" ? "mask" : "base_image" }] }
      : {}),
  }));
  if (o.prompt !== "") input.push({ type: "text", text: o.prompt });
  const cfg: Record<string, unknown> = {};
  if (o.task !== "upscale") cfg.thinking_level = o.thinking ?? "minimal";
  if (o.task === "upscale" || o.task === "svg_layering") {
    cfg.image_config = { task: o.task };
  }
  return { model: NB3_MODEL, input, response_format: fmt,
    ...(Object.keys(cfg).length ? { generation_config: cfg } : {}),
    store: false, stream: false, background: false };
}

const R = (k: string) => GOOGLE_CURRENT_PRICES.rows[`nano-banana-3:${k}`]!
  .micros;
const rates = (): Rates => ({ input: R("in"), media: R("out-image"),
  text: R("out-text") });

/** The table's cost of a call of `images` pictures of a size, rounded
 * up: each picture is billed as one at its tier. */
export function nb3Estimate(tier: Tier, promptChars: number, refs: number,
  images = 1): number {
  const t = GOOGLE_CURRENT_PRICES;
  return priceOf(t, "nano-banana-3:out-image",
    NB3_IMAGE_TOKENS[tier] * images)
    + priceOf(t, "nano-banana-3:out-text", TEXT_ALLOWANCE)
    + priceOf(t, "nano-banana-3:in",
      promptChars + refs * REFERENCE_ALLOWANCE);
}

function plan(r: MarketingMediaRequest, timeoutMs?: number) {
  const a = r.asked;
  if (!a.width || !a.height) return refuse(
    "a picture is asked for with its width and height");
  if (a.format !== "png" && a.format !== "jpg") return refuse(
    "google's page shows png and jpeg pictures only");
  const s = pickNb3Size(a.width, a.height);
  if (!s) return refuse(`google offers no size that holds ${a.width}x`
    + `${a.height} in the ratios its page lists`);
  if (s.tier === "4K" && !r.fourK) return refuse(
    "4K is made only when the client's brief asks for it in writing");
  const long = s.tier === "4K" || r.task === "layer_split"
    || r.task === "svg_layering";
  if (long && timeoutMs !== undefined && timeoutMs < LONG_MS) {
    return refuse("google asks for a client timeout of 300 seconds or "
      + "more for this call: set the call's time limit to 300000");
  }
  return s;
}

/** The options of a call, from the request and the plan. An upscale
 * keeps each picture's ratio, so none is sent. */
function optionsOf(r: MarketingMediaRequest, prompt: string,
  p: { ratio: string; tier: Tier }, refs: CallContext["references"]):
Nb3Options {
  const png = r.asked.format === "png" && r.task === "layer_split";
  return { prompt, tier: p.tier, refs,
    ...(r.task === "upscale" ? {} : { ratio: p.ratio }),
    ...(r.asked.format === "jpg" ? { mime: "image/jpeg" as const }
      : png ? { mime: "image/png" as const } : {}),
    ...(r.thinking ? { thinking: r.thinking } : {}),
    ...(r.background ? { background: r.background } : {}),
    ...(r.task ? { task: r.task } : {}),
    ...(r.layers !== undefined ? { layers: r.layers } : {}) };
}

export const googleNanoBanana3: MediaAdapter = {
  provider: "google", table: GOOGLE_CURRENT_PRICES,
  makes: (r) => r.kind === "image" && r.model === NB3_MODEL,
  estimate(r, sheet, refs) {
    const ar = refuseArabic("a Google picture", sheet.prompt);
    if (ar) return ar;
    const p = plan(r);
    if ("ok" in p) return p;
    if (refs > MAX_REFERENCES) return refuse("google takes 14 reference "
      + "pictures for a picture");
    const n = nb3Outputs({ ...(r.task ? { task: r.task } : {}),
      ...(r.layers !== undefined ? { layers: r.layers } : {}),
      refs: Array.from({ length: refs }, () => ({ mime: "", data: "" })) });
    if (typeof n === "string") return refuse(n);
    return { ok: true, estimate: nb3Estimate(p.tier, sheet.prompt.length,
      refs, n) };
  },
  async generate(c, r, sheet) {
    const ar = refuseArabic("a Google picture", sheet.prompt);
    if (ar) return ar;
    const p = plan(r, c.timeoutMs);
    if ("ok" in p) return p;
    const o = optionsOf(r, sheet.prompt, p, c.references);
    const why = nb3Refusal(o);
    if (why) return refuse(why);
    const n = nb3Outputs(o) as number;
    const got = await createInteraction(c, nb3Body(o),
      { "api-revision": "2026-05-20" });
    if (!got.ok) return got;
    const cost = usageCost(got.json, rates(), "image");
    const done = got.json.status === "completed";
    const all = done ? nb3Images(got.json) : [];
    const img = done ? findContent(got.json, "image") : undefined;
    if (!img?.data || all.length === 0) {
      const words = failedWords(got.json);
      return cost === null ? providerWords(words)
        : charged(words, cost, "usage");
    }
    const table = nb3Estimate(p.tier, sheet.prompt.length,
      c.references.length, n);
    const made: Nb3Made = { model: NB3_MODEL, mark: MARK,
      bytes: new Uint8Array(Buffer.from(img.data, "base64")),
      extension: img.mime_type === "image/jpeg" ? "jpg" : "png",
      cost: cost ?? table, costBasis: cost === null ? "by table" : "usage",
      ...(got.json.model ? { reportedModel: got.json.model } : {}),
      ...(got.json.id ? { providerRequestId: got.json.id } : {}) };
    return { ok: true, made: n === 1 && !o.task ? made
      : { ...made, extension: all[0]!.extension, images: all } };
  },
};
