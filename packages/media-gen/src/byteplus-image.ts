// Pictures from BytePlus's Seedream (Seedream 5.5 first). Written from
// https://docs.byteplus.com/en/docs/modelark/image-generation-api
// (updated 2026-12-10) and /model-pricing, read on 2026-12-11. The
// page says: POST /images/generations; `size` is a tier (5.5 and
// 5.0-flash: 1K, 1.5K, 2K; 4.0: 1K, 2K, 4K; 4.5: 2K, 4K; 5.0-lite: 2K,
// 3K, 4K) or WIDTHxHEIGHT (5.5: 921,600 to 8,294,400 pixels; 5.0-flash:
// 921,600 to 4,624,220; ratio 1:16 to 16:1); up to 10 reference
// pictures for 5.5 and flash, 14 for the others, each up to 30 MB,
// jpeg png webp bmp tiff gif heic heif; Arabic prompts are supported
// by 5.5 and flash; `response_format` is url (valid 24 hours) or
// b64_json; `watermark` defaults to true and puts an "AI-generated"
// mark bottom right; an image that fails is not billed; the answer
// holds data[], each with url or b64_json and size, or an error, and
// usage.generated_images. It does not say: a prompt length limit
// (it advises under 600 English words), the pixel range of a width
// and height for 4.0, 4.5 and lite (so those take a tier only), the
// file type of the older models (read from the bytes), whether any
// invisible mark is embedded, or how well Arabic lettering renders.
import { z } from "zod";
import {
  charged, keyRefused, providerWords, refuse, unknownCharge,
} from "./answer";
import {
  BYTEPLUS_BASE, byteplusHeaders, byteplusWords, dataAddress,
  pictureKind, readInput, type ByteplusCall,
} from "./byteplus-common";
import { priceOf } from "./prices";
import { BYTEPLUS_PRICES as T } from "./prices-byteplus";
import type { Failure, Made } from "./types";

const TIERS = {
  "dola-seedream-5-5-261028": ["1K", "1.5K", "2K"],
  "dola-seedream-5-0-flash-260915": ["1K", "1.5K", "2K"],
  "seedream-5-0-lite-260128": ["2K", "3K", "4K"],
  "seedream-4-5-251128": ["2K", "4K"],
  "seedream-4-0-250828": ["1K", "2K", "4K"],
} as const;
export type SeedreamModel = keyof typeof TIERS;
const MODELS = Object.keys(TIERS) as [SeedreamModel, ...SeedreamModel[]];
const MAX_PIXELS = { "dola-seedream-5-5-261028": 8_294_400,
  "dola-seedream-5-0-flash-260915": 4_624_220 } as Record<string, number>;
const MIMES = ["image/jpeg", "image/png", "image/webp", "image/bmp",
  "image/tiff", "image/gif", "image/heic", "image/heif"];
const maxRefs = (m: SeedreamModel) =>
  m.includes("5-5") || m.includes("flash") ? 10 : 14;

export const SeedreamInput = z.object({
  model: z.enum(MODELS),
  prompt: z.string().min(1, "a prompt is needed"),
  /** A tier ("2K") or "WIDTHxHEIGHT" (5.5 and 5.0-flash only). */
  size: z.string().regex(/^(\d(\.5)?K|\d{3,4}x\d{3,4})$/),
  references: z.array(z.object({ mime: z.string(), data: z.string() }))
    .default([]),
  /** The mark BytePlus adds; off unless the brief asks for it. */
  watermark: z.boolean().default(false),
  /** The most the caller will pay for this call, in micros. */
  budgetMicros: z.number().int().positive(),
});
export type SeedreamRequest = z.input<typeof SeedreamInput>;
type In = z.output<typeof SeedreamInput>;

/** The picture's price tier row for a count of pixels (5.5 only). */
function tierRow(model: string, pixels: number): string {
  if (!model.includes("5-5")) return `${model}:out`;
  if (pixels <= 2_601_123.84) return `${model}:out-1.5K`;
  return pixels <= 4_624_220.16 ? `${model}:out-2K` : `${model}:out-max`;
}

/** The pixels a size asks for; a tier takes its dearest shape. */
function pixelsOf(i: In): number | string {
  const wh = /^(\d+)x(\d+)$/.exec(i.size);
  if (!wh) {
    if (!(TIERS[i.model] as readonly string[]).includes(i.size)) {
      return `${i.model} takes the sizes ${TIERS[i.model].join(", ")}`;
    }
    return i.size === "2K" ? 4_194_304 : 2_359_296;
  }
  const cap = MAX_PIXELS[i.model];
  if (!cap) return `${i.model} takes a size tier here, not a width and `
    + "height (the page gives no pixel range for it)";
  const [w, h] = [Number(wh[1]), Number(wh[2])];
  if (w * h < 921_600 || w * h > cap || w / h > 16 || h / w > 16) {
    return `a size must hold 921,600 to ${cap} pixels, ratio 1:16 to 16:1`;
  }
  return w * h;
}

function checked(raw: unknown): { i: In; px: number } | Failure {
  const r = readInput(SeedreamInput, raw);
  if (!r.ok) return refuse(`byteplus picture: ${r.message}`);
  const i = r.value;
  if (i.references.length > maxRefs(i.model)) return refuse(
    `${i.model} takes ${maxRefs(i.model)} reference pictures at most`);
  if (i.references.some((p) => !MIMES.includes(p.mime.toLowerCase()))) {
    return refuse("a reference picture is jpeg, png, webp, bmp, tiff, "
      + "gif, heic or heif");
  }
  const px = pixelsOf(i);
  return typeof px === "string" ? refuse(`byteplus: ${px}`) : { i, px };
}

/** The price in micros before the call, or a refusal. */
export function estimateSeedream(raw: unknown):
{ ok: true; estimate: number } | Failure {
  const c = checked(raw);
  if ("ok" in c) return c;
  const inKey = `${c.i.model}:in-image`;
  const refs = T.rows[inKey] ? priceOf(T, inKey, c.i.references.length) : 0;
  return { ok: true, estimate: priceOf(T, tierRow(c.i.model, c.px), 1)
    + refs };
}

type Answer = { data?: { b64_json?: string; size?: string;
  error?: { code?: string; message?: string } }[];
  usage?: { generated_images?: number };
  error?: { code?: string; message?: string } };

/** Makes one picture: the price is checked, then one call is sent. */
export async function makeSeedream(c: ByteplusCall, raw: unknown):
Promise<{ ok: true; made: Made } | Failure> {
  const e = estimateSeedream(raw);
  if (!e.ok) return e;
  const i = SeedreamInput.parse(raw);
  if (e.estimate > i.budgetMicros) return refuse(`byteplus: the table price `
    + `${e.estimate} micros is above the budget ${i.budgetMicros}`);
  let res;
  try {
    res = await c.http({ method: "POST", headers: byteplusHeaders(c),
      url: `${BYTEPLUS_BASE}/images/generations`, body: bodyOf(i) });
  } catch {
    return unknownCharge("byteplus: the call went out and no answer came; "
      + "whether money was taken is not known");
  }
  if (res.status === 401 || res.status === 403) {
    return keyRefused("byteplus", "the byteplus key");
  }
  if (res.status < 200 || res.status > 299) {
    return providerWords(byteplusWords(res, c.key));
  }
  return read(res.body, i, e.estimate);
}

function bodyOf(i: In): string {
  const five = i.model.includes("5-5") || i.model.includes("flash");
  return JSON.stringify({ model: i.model, prompt: i.prompt, size: i.size,
    response_format: "b64_json", watermark: i.watermark,
    ...(five ? { output_format: "png" } : {}),
    ...(i.references.length === 0 ? {} : { image: i.references.length === 1
      ? dataAddress(i.references[0]!) : i.references.map(dataAddress) }) });
}

/** The cost from the size and count the answer reports, else the
 * table price made before the call. */
function costOf(i: In, size: string | undefined, n: number | undefined,
  table: number): { micros: number; basis: "usage" | "by table" } {
  const wh = size ? /^(\d+)x(\d+)$/.exec(size) : null;
  if (!wh || n === undefined) return { micros: table, basis: "by table" };
  const one = priceOf(T, tierRow(i.model, Number(wh[1]) * Number(wh[2])), 1);
  const refs = T.rows[`${i.model}:in-image`]
    ? priceOf(T, `${i.model}:in-image`, i.references.length) : 0;
  return { micros: one * n + refs, basis: "usage" };
}

function read(body: Uint8Array, i: In, table: number):
{ ok: true; made: Made } | Failure {
  let j: Answer;
  try { j = JSON.parse(new TextDecoder().decode(body)); } catch {
    return providerWords("byteplus: the answer was not JSON");
  }
  const d = j.data?.[0];
  const words = d?.error ?? j.error;
  if (!d?.b64_json) return providerWords(`byteplus: no picture came${
    words ? ` (${[words.code, words.message].filter(Boolean).join(": ")})`
      : ""}; BytePlus bills only a picture that is made`);
  const bytes = new Uint8Array(Buffer.from(d.b64_json, "base64"));
  const kind = pictureKind(bytes);
  if (!kind) return charged("byteplus: the picture was neither png nor "
    + "jpeg", table, "by table");
  const cost = costOf(i, d.size, j.usage?.generated_images, table);
  return { ok: true, made: { bytes, extension: kind, model: i.model,
    cost: cost.micros, costBasis: cost.basis,
    ...(i.watermark ? { mark: "an AI-generated mark bottom right, as "
      + "BytePlus states for watermark true" } : {}),
    billableUnits: `${j.usage?.generated_images ?? 1} image` } };
}
