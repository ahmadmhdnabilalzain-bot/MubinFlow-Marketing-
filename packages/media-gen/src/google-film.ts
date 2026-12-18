// Film from Google's Gemini Omni 1.2 Flash (`gemini-omni-1.2-flash`).
// Written from https://ai.google.dev/gemini-api/docs/omni and /docs/
// pricing, read on 2026-12-06. The page says: 3 to 15 whole seconds;
// 16:9 or 9:16; 360p, 720p (default), 1080p and 4k (both upscaled);
// native audio; up to 6 reference pictures; every film carries a
// SynthID watermark; a film over 4 MB should come by `uri` delivery,
// which needs `store: true`; the interaction answers in one call
// (`background: false`) and the file is polled until it is ACTIVE.
// It does not say: the pixel size of each resolution, the frame rate,
// how long a film takes, the roles of reference pictures (they are
// given in the prompt, in words), or Arabic speech in film.
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { refuseArabic } from "./arabic-guard";
import { geminiHttp } from "./gemini-door";
import { providerWords, refuse, charged, scrub } from "./answer";
import {
  createInteraction, failedWords, findContent, GOOGLE_BASE, googleUrl,
  keyHeader, usageCost,
  type Content, type Rates,
} from "./google-common";
import { FILM_TOKENS_PER_SECOND, GOOGLE_PRICES } from "./prices-google";
import { priceOf } from "./prices";
import type { CallContext, Failure, MediaAdapter, Made } from "./types";

const MODEL = "gemini-omni-1.2-flash";
const MARK = "SynthID watermark, as Google states for every film";
const TEXT_ALLOWANCE = 2000;
const REFERENCE_ALLOWANCE = 1120;
const R = (k: string) => GOOGLE_PRICES.rows[`omni-1.2-flash:${k}`]!.micros;
const rates = (): Rates => ({ input: R("in"), media: R("out-video"),
  text: R("out-text") });

type Res = keyof typeof FILM_TOKENS_PER_SECOND;
type Plan = { ratio: "16:9" | "9:16"; res: Res; seconds: number };

function plan(r: MarketingMediaRequest, delivery: string): Plan | Failure {
  const { width: w, height: h, lengthSeconds: len, format } = r.asked;
  if (!w || !h || !len) return refuse(
    "a film is asked for with width, height and length in seconds");
  if (format !== "mp4") return refuse("google's page shows mp4 film only");
  const ratio = Math.abs(w / h - 16 / 9) < 0.02 ? "16:9"
    : Math.abs(w / h - 9 / 16) < 0.01 ? "9:16" : null;
  if (!ratio) return refuse("google offers 16:9 and 9:16 film only");
  const s = Math.min(w, h);
  const res: Res | null = s <= 360 ? "360p" : s <= 720 ? "720p"
    : s <= 1080 ? "1080p" : s <= 2160 ? "4k" : null;
  if (!res) return refuse("google offers no film above 4k");
  if (res === "4k" && !r.fourK) return refuse(
    "4K is made only when the client's brief asks for it in writing");
  const seconds = Math.ceil(len - 1e-9);
  if (seconds < 3 || seconds > 15) return refuse(
    "google makes film of 3 to 15 whole seconds");
  if (res !== "360p" && res !== "720p" && delivery !== "uri") return refuse(
    "a film above 720p is delivered by address, which keeps it at "
    + "google for 48 hours: set film delivery to uri");
  return { ratio, res, seconds };
}

function estimateOf(r: MarketingMediaRequest, refs: number, delivery: string,
  prompt: string): { ok: true; estimate: number } | Failure {
  const p = plan(r, delivery);
  if ("ok" in p) return p;
  if (refs > 6) return refuse("google takes 6 reference pictures for a film");
  const t = GOOGLE_PRICES;
  return { ok: true, estimate:
    priceOf(t, "omni-1.2-flash:out-video",
      FILM_TOKENS_PER_SECOND[p.res] * p.seconds)
    + priceOf(t, "omni-1.2-flash:out-text", TEXT_ALLOWANCE)
    + priceOf(t, "omni-1.2-flash:in",
      prompt.length + refs * REFERENCE_ALLOWANCE) };
}

async function fetchFile(c: CallContext, uri: string):
Promise<Uint8Array | Failure> {
  const id = /files\/([A-Za-z0-9_-]+)/.exec(uri)?.[1];
  if (!id) return providerWords("google: the film's address has no file");
  const head = keyHeader(c);
  const tries = Math.ceil(c.timeoutMs / 5000);
  for (let i = 0; i < tries; i++) {
    const s = await geminiHttp(c, { method: "GET", headers: head,
      url: googleUrl(c, `${GOOGLE_BASE}/files/${id}`) });
    const state = (JSON.parse(new TextDecoder().decode(s.body)) as
      { state?: string }).state;
    if (state === "ACTIVE") return (await geminiHttp(c, { method: "GET",
      headers: head, url: googleUrl(c,
        `${GOOGLE_BASE}/files/${id}:download?alt=media`) })).body;
    if (state === "FAILED") return providerWords("google: the film failed");
    await c.sleep(5000);
  }
  return providerWords("google: the film was not ready in time");
}

async function bytesOf(c: CallContext, v: Content):
Promise<Uint8Array | Failure> {
  try {
    if (v.data) return new Uint8Array(Buffer.from(v.data, "base64"));
    if (v.uri) return await fetchFile(c, v.uri);
  } catch (e) {
    return providerWords(scrub(`google: the film could not be read (${
      e instanceof Error ? e.message : "error"})`, c.key));
  }
  return providerWords("google: the answer holds no film");
}

export const googleFilm: MediaAdapter = {
  provider: "google", table: GOOGLE_PRICES,
  makes: (r) => r.kind === "video" && r.model === MODEL,
  estimate: (r, sheet, refs, e) => refuseArabic("a Google film",
    sheet.prompt) ?? estimateOf(r, refs, e.delivery, sheet.prompt),
  async generate(c, r, sheet) {
    const ar = refuseArabic("a Google film", sheet.prompt);
    if (ar) return ar;
    const p = plan(r, c.filmDelivery);
    if ("ok" in p) return p;
    if (c.references.length > 6) return refuse(
      "google takes 6 reference pictures for a film");
    const uri = c.filmDelivery === "uri";
    const input = [...c.references.map((x) => ({ type: "image",
      mime_type: x.mime, data: x.data })),
    { type: "text", text: sheet.prompt }];
    const fmt: Record<string, string> = { type: "video",
      aspect_ratio: p.ratio, resolution: p.res,
      duration: `${p.seconds}s` };
    if (uri) fmt.delivery = "uri";
    const got = await createInteraction(c, { model: MODEL, input,
      response_format: fmt, store: uri, stream: false, background: false });
    if (!got.ok) return got;
    const cost = usageCost(got.json, rates(), "video");
    const v = got.json.status === "completed"
      ? findContent(got.json, "video") : undefined;
    if (!v) {
      const w = failedWords(got.json);
      return cost === null ? providerWords(w) : charged(w, cost, "usage");
    }
    const bytes = await bytesOf(c, v);
    const table = estimateOf(r, c.references.length, c.filmDelivery,
      sheet.prompt);
    const paid = cost ?? (table.ok ? table.estimate : 0);
    const basis = cost === null ? "by table" as const : "usage" as const;
    if (!(bytes instanceof Uint8Array)) return charged(bytes.message, paid,
      basis);
    const made: Made = { bytes, extension: "mp4", model: MODEL, mark: MARK,
      cost: paid, costBasis: basis,
      ...(got.json.model ? { reportedModel: got.json.model } : {}),
      ...(got.json.id ? { providerRequestId: got.json.id } : {}) };
    return { ok: true, made };
  },
};
