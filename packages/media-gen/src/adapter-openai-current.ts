// GPT Image 2.6 as a router adapter, from the checked input of
// `openai-current-*`. The request's width and height become a size
// (edges in multiples of 16, as `openai-image.ts` rounds them); the
// sheet's purpose gives the quality (draft low, finished high);
// reference pictures go by the edits endpoint, a "mask" role as the
// mask. One picture per call (n of 1). A gif or svg is not asked for
// here: the pages give no price for them. The 2.5 pair stays with
// `openai-image.ts`.
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import {
  errorWords, keyRefused, providerWords, refuse, unknownCharge,
} from "./answer";
import { OPENAI_PRICES } from "./prices-openai";
import { openaiSize } from "./openai-image";
import { currentBody, EDIT_URL, GEN_URL, isEdit } from "./openai-current-body";
import {
  currentEstimate, readAnswer, readCurrent,
} from "./openai-current-run";
import type { CurrentInput } from "./openai-current-spec";
import type { Sheet } from "./sheet";
import type { Failure, MediaAdapter } from "./types";

export const OPENAI_CURRENT_MODELS = ["gpt-image-2.6-sunburst",
  "gpt-image-2.6-flare"];
type Pic = { mime: string; data: string; role?: string };

function inputOf(r: MarketingMediaRequest, sheet: Sheet, pics: Pic[]):
CurrentInput | Failure {
  const a = r.asked;
  if (!a.width || !a.height) return refuse(
    "a picture is asked for with its width and height");
  if (a.format !== "png" && a.format !== "jpg") return refuse(
    "openai pictures are asked as png or jpeg here");
  const s = openaiSize(a.width, a.height, r.model);
  if (typeof s === "string") return refuse(`openai offers no size: ${s}`);
  const bare = (x: Pic) => ({ mime: x.mime, data: x.data });
  const mask = pics.find((x) => x.role === "mask");
  const rest = pics.filter((x) => x.role !== "mask").map(bare);
  return readCurrent({ model: r.model, prompt: sheet.prompt,
    size: s.size, n: 1, quality: sheet.purpose === "draft" ? "low"
      : "high", outputFormat: a.format === "jpg" ? "jpeg" : "png",
    pictures: rest, ...(mask ? { mask: bare(mask) } : {}),
    fourK: r.fourK === true });
}

/** Stand-ins for an estimate: the count prices it; a mask only
 * changes what may be edited, and is checked when the call is made. */
const blank = (s: Sheet): Pic[] => (s.references ?? [])
  .filter((x) => x.role !== "mask")
  .map(() => ({ mime: "image/png", data: "A" }));

export const openaiCurrent: MediaAdapter = {
  provider: "openai", table: OPENAI_PRICES,
  makes: (r) => r.kind === "image"
    && OPENAI_CURRENT_MODELS.includes(r.model),
  estimate(r, sheet, _refs, env) {
    const i = inputOf(r, sheet, blank(sheet));
    return "ok" in i ? i : currentEstimate(i, env);
  },
  async generate(c, r, sheet) {
    const i = inputOf(r, sheet, c.references);
    if ("ok" in i) return i;
    const e = currentEstimate(i, { ceilings: c.ceilings });
    if (!e.ok) return e;
    let res;
    try {
      res = await c.http({ method: "POST", url: isEdit(i) ? EDIT_URL
        : GEN_URL, headers: { "content-type": "application/json",
        authorization: `Bearer ${c.key}` }, body: currentBody(i) });
    } catch {
      return unknownCharge("openai: the call went out and no answer "
        + "came; whether money was taken is not known");
    }
    if (res.status === 401) return keyRefused("openai", "");
    if (res.status < 200 || res.status > 299) return providerWords(
      `openai ${errorWords(res, c.key)}`);
    const a = readAnswer(res.body, i, e.estimate);
    return a.ok ? { ok: true, made: a.made[0]! } : a;
  },
};
