// Pictures from OpenAI's GPT Image (`gpt-image-2.6-sunburst`, `-flare`
// and the 2.5 pair). Written from https://developers.openai.com/api/
// docs/guides/image-generation, /api/reference/resources/images/
// methods/generate, /api/docs/pricing and /api/docs/guides/error-codes,
// read on 2026-12-06. The pages say: custom WIDTHxHEIGHT with edges
// in multiples of 16, ratio 1:3 to 3:1, an edge up to 3840, 655,360
// to 8,294,400 pixels (2.5 above 2560x1440 is experimental); quality
// low to max; png or jpeg; the answer holds data[0].b64_json and
// usage; a prompt up to 32,000 characters; an organisation may need
// verifying. They do not say: output tokens per size and quality
// (the host sets a ceiling), a model version in the answer, a mark
// (C2PA or other) in the picture, or Arabic lettering. Reference
// pictures go by the edits endpoint (`openai-edit.ts` says what that
// page says), so a real product photograph stays true in the new
// still; a mask, when given, marks where it may change.
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { providerWords, refuse } from "./answer";
import { errorWords, keyRefused, unknownCharge } from "./answer";
import { priceOf } from "./prices";
import { OPENAI_PRICES } from "./prices-openai";
import {
  EDIT_URL, editBody, editRefusal, type Pic,
} from "./openai-edit";
import type {
  CallContext, Failure, MediaAdapter, Made,
} from "./types";

const MODELS = ["gpt-image-2.6-sunburst", "gpt-image-2.6-flare",
  "gpt-image-2.5-sunburst", "gpt-image-2.5-flare"];
const URL = "https://api.openai.com/v1/images/generations";
const NO_IN_CEILING = "not found: openai's pages give no input tokens "
  + "for a reference picture; the host sets a ceiling from a measured run";
const NO_CEILING = "not found: openai's pages give no output tokens for "
  + "a size and quality; the host sets a ceiling from a measured run";
const up16 = (n: number) => Math.ceil(n / 16) * 16;

/** The size that holds the ask, or a reason. */
export function openaiSize(w: number, h: number, model: string):
{ size: string; w: number; h: number } | string {
  const k = Math.max(1, Math.sqrt(655_360 / (w * h)));
  const [ow, oh] = [up16(w * k), up16(h * k)];
  if (ow / oh > 3 || oh / ow > 3) return "the ratio is beyond 3:1";
  if (Math.max(ow, oh) > 3840 || ow * oh > 8_294_400) return "above 4K";
  if (model.includes("2.5") && ow * oh > 2560 * 1440) return "above "
    + "2560x1440, which openai calls experimental for 2.5";
  return { size: `${ow}x${oh}`, w: ow, h: oh };
}

function plan(r: MarketingMediaRequest, prompt: string) {
  const a = r.asked;
  if (!a.width || !a.height) return refuse(
    "a picture is asked for with its width and height");
  if (a.format !== "png" && a.format !== "jpg") return refuse(
    "openai pictures are asked as png or jpeg here");
  if (prompt.length > 32_000) return refuse(
    "openai takes a prompt of 32,000 characters");
  const s = openaiSize(a.width, a.height, r.model);
  if (typeof s !== "string" && Math.min(s.w, s.h) >= 2160 && !r.fourK)
    return refuse("4K is made only when the client's brief asks for it "
      + "in writing");
  return typeof s === "string" ? refuse(`openai offers no size: ${s}`) : s;
}

export const openaiImage: MediaAdapter = {
  provider: "openai", table: OPENAI_PRICES,
  // The 2.6 pair goes to `adapter-openai-current.ts`.
  makes: (r) => r.kind === "image" && MODELS.includes(r.model)
    && r.model.includes("2.5"),
  estimate(r, sheet, refs, env) {
    const p = plan(r, sheet.prompt);
    if ("ok" in p) return p;
    const cap = env.ceilings.openaiImageOutputTokens;
    if (!cap) return refuse(NO_CEILING);
    const inCap = env.ceilings.openaiImageInputTokens;
    if (refs > 0 && !inCap) return refuse(NO_IN_CEILING);
    return { ok: true, estimate: priceOf(OPENAI_PRICES, "image:out", cap)
      + priceOf(OPENAI_PRICES, "image:in-text", sheet.prompt.length)
      + (refs > 0 ? priceOf(OPENAI_PRICES, "image:in-image", inCap!) : 0) };
  },
  async generate(c, r, sheet) {
    const p = plan(r, sheet.prompt);
    if ("ok" in p) return p;
    const cap = c.ceilings.openaiImageOutputTokens;
    if (!cap) return refuse(NO_CEILING);
    const e = editOf(c);
    if (!("edit" in e)) return e;
    let res;
    try {
      res = await c.http({ method: "POST", url: e.edit ? EDIT_URL : URL,
        headers: { "content-type": "application/json",
          authorization: `Bearer ${c.key}` },
        body: e.edit ? editBody({ model: r.model, prompt: sheet.prompt,
          size: p.size, quality: quality(sheet), format: format(r),
          pics: e.pics, ...(e.mask ? { mask: e.mask } : {}) })
          : JSON.stringify({ model: r.model, prompt: sheet.prompt, n: 1,
            size: p.size, quality: quality(sheet),
            output_format: format(r) }) });
    } catch {
      return unknownCharge("openai: the call went out and no answer "
        + "came; whether money was taken is not known");
    }
    if (res.status === 401) return keyRefused("openai", "");
    if (res.status < 200 || res.status > 299) return providerWords(
      `openai ${errorWords(res, c.key)}`);
    return read(res, r, priceOf(OPENAI_PRICES, "image:out", cap)
      + priceOf(OPENAI_PRICES, "image:in-text", sheet.prompt.length)
      + (e.edit ? priceOf(OPENAI_PRICES, "image:in-image", e.inCap) : 0));
  },
};

const quality = (s: { purpose?: string | undefined }) =>
  s.purpose === "draft" ? "low" : "high";
const format = (r: MarketingMediaRequest) =>
  r.asked.format === "jpg" ? "jpeg" : "png";

type Edit = { edit: false; pics: []; mask?: undefined; inCap: 0 }
  | { edit: true; pics: Pic[]; mask: Pic | undefined; inCap: number };

/** Whether this call is an edit (the sheet listed pictures), with its
 * pictures, mask and input ceiling, or a refusal. */
function editOf(c: CallContext): Failure | Edit {
  if (c.references.length === 0) return { edit: false, pics: [],
    inCap: 0 };
  const inCap = c.ceilings.openaiImageInputTokens;
  if (!inCap) return refuse(NO_IN_CEILING);
  const pics = c.references.filter((x) => x.role !== "mask");
  const mask = c.references.find((x) => x.role === "mask");
  return editRefusal(pics, mask) ?? { edit: true, pics, mask, inCap };
}

type Answer = { data?: { b64_json?: string }[]; output_format?: string;
  usage?: { input_tokens_details?: { image_tokens?: number;
    text_tokens?: number }; output_tokens?: number } };

function read(res: { body: Uint8Array },
  r: MarketingMediaRequest, table: number): { ok: true; made: Made }
  | Failure {
  let j: Answer;
  try { j = JSON.parse(new TextDecoder().decode(res.body)); } catch {
    return providerWords("openai: the answer was not JSON");
  }
  const b64 = j.data?.[0]?.b64_json;
  const u = j.usage;
  const cost = u && u.output_tokens !== undefined
    ? priceOf(OPENAI_PRICES, "image:out", u.output_tokens)
      + priceOf(OPENAI_PRICES, "image:in-text",
        u.input_tokens_details?.text_tokens ?? 0)
      + priceOf(OPENAI_PRICES, "image:in-image",
        u.input_tokens_details?.image_tokens ?? 0) : null;
  if (!b64) return cost === null ? providerWords(
    "openai: the answer holds no picture") : { ok: false,
    code: "render-refused", message: "openai: the answer holds no "
      + "picture", charged: { cost, costBasis: "usage" } };
  return { ok: true, made: { model: r.model, cost: cost ?? table,
    costBasis: cost === null ? "by table" : "usage",
    bytes: new Uint8Array(Buffer.from(b64, "base64")),
    extension: j.output_format === "jpeg" ? "jpg" : "png" } };
}
