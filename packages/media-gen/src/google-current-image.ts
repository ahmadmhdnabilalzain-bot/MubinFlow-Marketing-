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
// It does not say: how Arabic lettering renders (Arabic, ar-EG, is
// listed as a best-performance language), or the input tokens one
// reference picture costs in a generation (an allowance is used).
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { charged, providerWords, refuse } from "./answer";
import {
  createInteraction, failedWords, findContent, usageCost, type Rates,
} from "./google-common";
import {
  GOOGLE_CURRENT_PRICES, NB3_IMAGE_TOKENS,
} from "./prices-google-current";
import { priceOf } from "./prices";
import type { CallContext, Failure, MediaAdapter } from "./types";

export const NB3_MODEL = "gemini-nano-banana-3";
const MARK = "SynthID watermark, as Google states for every picture";
export type Tier = keyof typeof NB3_IMAGE_TOKENS;
export type Thinking = "minimal" | "medium" | "high";
/** Each ratio's 1K, 2K and 4K pixel size, from the page's table. */
const RATIOS: Record<string, [string, string, string]> = {
  "1:1": ["1024x1024", "2048x2048", "4096x4096"],
  "1:4": ["512x2048", "1024x4096", "2048x8192"],
  "1:8": ["352x2816", "704x5632", "1408x11264"],
  "2:3": ["832x1248", "1664x2496", "3328x4992"],
  "3:2": ["1248x832", "2496x1664", "4992x3328"],
  "3:4": ["864x1152", "1752x2336", "3504x4672"],
  "4:1": ["2048x512", "4096x1024", "8192x2048"],
  "4:3": ["1152x864", "2336x1752", "4672x3504"],
  "4:5": ["895x1120", "1817x2272", "3634x4544"],
  "5:4": ["1120x895", "2272x1817", "4544x3634"],
  "8:1": ["2816x352", "5632x704", "11264x1408"],
  "9:16": ["756x1344", "1530x2720", "3060x5440"],
  "16:9": ["1344x756", "2720x1530", "5440x3060"],
  "21:9": ["1493x640", "3061x1312", "6122x2624"],
};
const TIERS: Tier[] = ["1K", "2K", "4K"];
const TEXT_ALLOWANCE = 2000;
const REFERENCE_ALLOWANCE = 1120;
const MAX_REFERENCES = 14;

const dims = (s: string) => s.split("x").map(Number) as [number, number];

/** The ratio and smallest size that hold the picture asked for. 8K is
 * never picked: it is asked for by name (see `Nb3Options.tier`). */
export function pickNb3Size(w: number, h: number):
{ ratio: string; tier: Tier } | null {
  for (const [ratio, sizes] of Object.entries(RATIOS)) {
    const [bw, bh] = dims(sizes[0]);
    if (Math.abs(bw / bh - w / h) > 0.01 * (bw / bh)) continue;
    for (let i = 0; i < 3; i++) {
      const [sw, sh] = dims(sizes[i]!);
      if (sw >= w && sh >= h) return { ratio, tier: TIERS[i]! };
    }
  }
  return null;
}

/** What one Nano Banana 3 call is told. */
export type Nb3Options = {
  prompt: string; ratio?: string; tier?: Tier; thinking?: Thinking;
  mime?: "image/png" | "image/jpeg";
  background?: "auto" | "transparent" | "opaque";
  task?: "upscale" | "svg_layering";
  refs: CallContext["references"];
};

/** Why these options cannot be sent, in plain words, or null. */
export function nb3Refusal(o: Nb3Options): string | null {
  const pics = o.refs.filter((x) => x.role !== "mask");
  if (o.ratio !== undefined && !(o.ratio in RATIOS)) return `google's page `
    + `lists no ratio ${o.ratio} for nano banana 3`;
  if (o.refs.length > MAX_REFERENCES) return "google takes 14 reference "
    + "pictures for a picture";
  if (o.background === "transparent" && o.mime === "image/jpeg") return "a "
    + "transparent picture is png: google refuses jpeg with it";
  if (o.task === "upscale") {
    if (o.prompt !== "") return "an upscale takes pictures and no words";
    if (o.ratio !== undefined) return "an upscale keeps each picture's "
      + "ratio: none is set";
    if (pics.length < 1) return "an upscale takes 1 to 14 pictures";
    if (o.tier === "1K") return "an upscale goes to 2K, 4K or 8K";
  }
  if (o.task === "svg_layering" && o.refs.length > 0) return "a layered "
    + "svg is made from words alone here";
  return null;
}

/** The request body, as the page shows it. */
export function nb3Body(o: Nb3Options): object {
  const fmt: Record<string, string> = { type: "image" };
  if (o.ratio) fmt.aspect_ratio = o.ratio;
  if (o.tier) fmt.image_size = o.tier;
  if (o.mime) fmt.mime_type = o.mime;
  if (o.background) fmt.background = o.background;
  const masked = o.refs.some((x) => x.role === "mask");
  const input: object[] = o.refs.map((x) => ({ type: "image",
    mime_type: x.mime, data: x.data,
    ...(masked ? { annotations: [{ type: "image_metadata",
      reference_type: x.role === "mask" ? "mask" : "base_image" }] } : {}),
  }));
  if (o.prompt !== "") input.push({ type: "text", text: o.prompt });
  const cfg: Record<string, unknown> = {};
  if (o.task !== "upscale") cfg.thinking_level = o.thinking ?? "minimal";
  if (o.task) cfg.image_config = { task: o.task };
  return { model: NB3_MODEL, input, response_format: fmt,
    ...(Object.keys(cfg).length ? { generation_config: cfg } : {}),
    store: false, stream: false, background: false };
}

const R = (k: string) => GOOGLE_CURRENT_PRICES.rows[`nano-banana-3:${k}`]!
  .micros;
const rates = (): Rates => ({ input: R("in"), media: R("out-image"),
  text: R("out-text") });

/** The table's cost of a picture of a size, rounded up. */
export function nb3Estimate(tier: Tier, promptChars: number, refs: number):
number {
  const t = GOOGLE_CURRENT_PRICES;
  return priceOf(t, "nano-banana-3:out-image", NB3_IMAGE_TOKENS[tier])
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
  if (s.tier === "4K" && timeoutMs !== undefined && timeoutMs < 300_000) {
    return refuse("google asks for a client timeout of 300 seconds or "
      + "more at 4K: set the call's time limit to 300000");
  }
  return s;
}

export const googleNanoBanana3: MediaAdapter = {
  provider: "google", table: GOOGLE_CURRENT_PRICES,
  makes: (r) => r.kind === "image" && r.model === NB3_MODEL,
  estimate(r, sheet, refs) {
    const p = plan(r);
    if ("ok" in p) return p;
    if (refs > MAX_REFERENCES) return refuse("google takes 14 reference "
      + "pictures for a picture");
    return { ok: true, estimate: nb3Estimate(p.tier, sheet.prompt.length,
      refs) };
  },
  async generate(c, r, sheet) {
    const p = plan(r, c.timeoutMs);
    if ("ok" in p) return p;
    const o: Nb3Options = { prompt: sheet.prompt, ratio: p.ratio,
      tier: p.tier, refs: c.references,
      ...(r.asked.format === "jpg" ? { mime: "image/jpeg" as const }
        : {}) };
    const why = nb3Refusal(o);
    if (why) return refuse(why);
    const got = await createInteraction(c, nb3Body(o),
      { "api-revision": "2026-05-20" });
    if (!got.ok) return got;
    const cost = usageCost(got.json, rates(), "image");
    const img = got.json.status === "completed"
      ? findContent(got.json, "image") : undefined;
    if (!img?.data) {
      const words = failedWords(got.json);
      return cost === null ? providerWords(words)
        : charged(words, cost, "usage");
    }
    const table = nb3Estimate(p.tier, sheet.prompt.length,
      c.references.length);
    return { ok: true, made: { model: NB3_MODEL, mark: MARK,
      bytes: new Uint8Array(Buffer.from(img.data, "base64")),
      extension: img.mime_type === "image/jpeg" ? "jpg" : "png",
      cost: cost ?? table, costBasis: cost === null ? "by table" : "usage",
      ...(got.json.model ? { reportedModel: got.json.model } : {}),
      ...(got.json.id ? { providerRequestId: got.json.id } : {}) } };
  },
};
