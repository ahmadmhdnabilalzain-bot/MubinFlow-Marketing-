// Pictures from Google's Nano Banana 2.1 (`gemini-nano-banana-2.1`).
// Written from https://ai.google.dev/gemini-api/docs/image-generation
// and /docs/pricing, read on 2026-12-06. The page says: every picture
// carries a SynthID watermark; up to 14 reference pictures; sizes 1K,
// 2K and 4K in the listed ratios; thinking minimal, medium or high.
// It does not say: Arabic lettering in pictures, whether a repeat of
// the same request makes the same picture, or the input tokens a
// reference picture costs (an allowance is used and marked).
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { refuseArabic } from "./arabic-guard";
import { charged, providerWords, refuse } from "./answer";
import {
  createInteraction, failedWords, findContent, usageCost, type Rates,
} from "./google-common";
import { GOOGLE_PRICES, IMAGE_TOKENS } from "./prices-google";
import { priceOf } from "./prices";
import type { Failure, MediaAdapter } from "./types";

const MODEL = "gemini-nano-banana-2.1";
const MARK = "SynthID watermark, as Google states for every picture";
/** The base (1K) size of each ratio the page lists; 2K doubles it and
 * 4K quadruples it, as the page's table shows. */
const RATIOS: Record<string, [number, number]> = {
  "1:1": [1024, 1024], "1:4": [512, 2048], "1:8": [384, 3072],
  "2:3": [848, 1264], "3:2": [1264, 848], "3:4": [896, 1200],
  "4:1": [2048, 512], "4:3": [1200, 896], "4:5": [928, 1152],
  "5:4": [1152, 928], "8:1": [3072, 384], "9:16": [768, 1376],
  "16:9": [1376, 768], "21:9": [1584, 672],
};
const TIERS = [["1K", 1], ["2K", 2], ["4K", 4]] as const;
/** Allowances where the page states no figure; they are not Google's. */
const TEXT_ALLOWANCE = 2000;
const REFERENCE_ALLOWANCE = 1120;

/** The ratio and size that hold the picture asked for, or null. */
export function pickSize(w: number, h: number):
{ ratio: string; tier: "1K" | "2K" | "4K" } | null {
  for (const [ratio, [bw, bh]] of Object.entries(RATIOS)) {
    if (Math.abs(bw / bh - w / h) > 0.01 * (bw / bh)) continue;
    for (const [tier, k] of TIERS) {
      if (bw * k >= w && bh * k >= h) return { ratio, tier };
    }
  }
  return null;
}

const rates = (): Rates => ({ input: GOOGLE_PRICES.rows[
  "nano-banana-2.1:in"]!.micros, media: GOOGLE_PRICES.rows[
  "nano-banana-2.1:out-image"]!.micros, text: GOOGLE_PRICES.rows[
  "nano-banana-2.1:out-text"]!.micros });

function plan(r: MarketingMediaRequest) {
  const a = r.asked;
  if (!a.width || !a.height) return refuse(
    "a picture is asked for with its width and height");
  if (a.format !== "png" && a.format !== "jpg") return refuse(
    "google's page shows png and jpeg pictures only");
  const s = pickSize(a.width, a.height);
  if (s && s.tier === "4K" && !r.fourK) return refuse(
    "4K is made only when the client's brief asks for it in writing");
  return s ?? refuse(`google offers no size that holds ${a.width}x`
    + `${a.height} in the ratios its page lists`);
}

function estimateOf(r: MarketingMediaRequest, prompt: string, refs: number):
{ ok: true; estimate: number } | Failure {
  const p = plan(r);
  if ("ok" in p) return p;
  const t = GOOGLE_PRICES;
  return { ok: true, estimate:
    priceOf(t, "nano-banana-2.1:out-image", IMAGE_TOKENS[p.tier])
    + priceOf(t, "nano-banana-2.1:out-text", TEXT_ALLOWANCE)
    + priceOf(t, "nano-banana-2.1:in",
      prompt.length + refs * REFERENCE_ALLOWANCE) };
}

export const googleImage: MediaAdapter = {
  provider: "google", table: GOOGLE_PRICES,
  makes: (r) => r.kind === "image" && r.model === MODEL,
  estimate: (r, sheet, refs) => refuseArabic("a Google picture",
    sheet.prompt) ?? estimateOf(r, sheet.prompt, refs),
  async generate(c, r, sheet) {
    const ar = refuseArabic("a Google picture", sheet.prompt);
    if (ar) return ar;
    const p = plan(r);
    if ("ok" in p) return p;
    const input = [{ type: "text", text: sheet.prompt },
      ...c.references.map((x) => ({ type: "image", mime_type: x.mime,
        data: x.data }))];
    const fmt: Record<string, string> = { type: "image",
      aspect_ratio: p.ratio, image_size: p.tier };
    if (r.asked.format === "jpg") fmt.mime_type = "image/jpeg";
    const got = await createInteraction(c, { model: MODEL, input,
      response_format: fmt, generation_config: { thinking_level: "minimal" },
      store: false, stream: false, background: false },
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
    const table = estimateOf(r, sheet.prompt, c.references.length);
    const jpg = img.mime_type === "image/jpeg";
    return { ok: true, made: { model: MODEL, mark: MARK,
      bytes: new Uint8Array(Buffer.from(img.data, "base64")),
      extension: jpg ? "jpg" : "png",
      cost: cost ?? (table.ok ? table.estimate : 0),
      costBasis: cost === null ? "by table" : "usage",
      ...(got.json.model ? { reportedModel: got.json.model } : {}),
      ...(got.json.id ? { providerRequestId: got.json.id } : {}) } };
  },
};
