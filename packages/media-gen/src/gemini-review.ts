// A judgement from Gemini 4 Neon: a system text (a role and its
// frameworks), a task text and any pictures, clips or sounds go in one
// generateContent call; the answer text, the token counts and the cost
// come back. Written from https://ai.google.dev/gemini-api/docs/models/
// gemini-4-neon and /docs/pricing, read on 2026-12-16, and the call
// of stt-gemini.ts. Files go inline (a request holds 20 MB at most,
// prompt included); a larger set is refused, not sent. The relay holds
// the key; with no relay the key goes in `x-goog-api-key`. The pricing
// page gives one standard tier for this model: USD 3 per million input
// tokens, USD 15 per million output tokens, thinking tokens counted
// as output, with no higher rate for long prompts. The batch and flex
// tiers (half the price) are not used. One call, never repeated.
import {
  errorWords, keyRefused, providerWords, refuse, unknownCharge,
} from "./answer";
import { refuseArabic } from "./arabic-guard";
import { GOOGLE_BASE } from "./google-common";
import { reviewConfig, type SentRequest } from "./review-config";
import { type PriceTable, priceOf } from "./prices";
import { GOOGLE_USAGE_PRICES } from "./prices-google-text";
import { viaRelay } from "./relay";
import type { Failure, Http } from "./types";

/** The seat's model. org/runtime.json is the one place it is set
 * (LEDGER 4mk); a test pins this equal to it. */
export const GEMINI_REVIEW_MODEL = "gemini-4-neon";
export const REVIEW_REQUEST_LIMIT = 20 * 1024 * 1024;
/** The relay refuses a call with no User-Agent. */
export const REVIEW_USER_AGENT = "mubinflow-marketing-review/1";

const G = "https://ai.google.dev/gemini-api/docs/pricing";
/** Micros a token, read 2026-12-16. */
export const GEMINI_REVIEW_PRICES: PriceTable = {
  provider: "google", currency: "USD", readAt: "2026-12-16",
  rows: {
    [`${GEMINI_REVIEW_MODEL}:in`]: { micros: 3, unit: "input token",
      source: `${G}#gemini-4-neon`,
      note: "USD 3.00 per million, standard tier, any prompt length" },
    [`${GEMINI_REVIEW_MODEL}:out`]: { micros: 15, unit: "output token",
      source: `${G}#gemini-4-neon`,
      note: "USD 15.00 per million, thinking tokens included" },
  },
};

const MIMES: Record<string, string> = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png",
  webp: "image/webp", mp4: "video/mp4", wav: "audio/wav",
  mp3: "audio/mpeg",
};

/** One file to look at or hear. */
export type ReviewFile = { name: string; bytes: Uint8Array };
export type ReviewContext = { http: Http; key: string; relay?: string;
  now?: () => number };
export type ReviewInput = {
  /** What the call is for: it decides the thinking (org/gemini-limits
   * .json lists the creative and the checking phases). */
  phase: string; system: string; task: string; files?: ReviewFile[];
  /** A lower limit on the answer than the config's, so a call cannot
   * run past the relay's time limit (about 100 s). */
  maxOutputTokens?: number;
};
export type ReviewResult = {
  ok: true; text: string; model: string; inputTokens: number;
  outputTokens: number; thoughtTokens: number; cachedTokens: number;
  costUsd: number;
} | Failure;

/** The media type of a file name, or null when it is not accepted. */
export function reviewMime(name: string): string | null {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return MIMES[ext] ?? null;
}

/** The request parts, or the reason the files cannot go. The bytes
 * that repeat come first (the files), the question that changes comes
 * last, so Gemini's cache reads the files whatever is asked. */
function parts(i: ReviewInput): object[] | Failure {
  const out: object[] = [];
  let size = i.system.length + i.task.length;
  for (const f of i.files ?? []) {
    const mime = reviewMime(f.name);
    if (!mime) return refuse(`${f.name}: not a jpg, png, webp, mp4, `
      + "wav or mp3 file");
    if (f.bytes.length === 0) return refuse(`${f.name}: the file is empty`);
    const data = Buffer.from(f.bytes).toString("base64");
    size += data.length;
    out.push({ inline_data: { mime_type: mime, data } });
  }
  if (size > REVIEW_REQUEST_LIMIT - 8192) return refuse("gemini takes "
    + "20 MB a request inline: the files and text are too large");
  out.push({ text: i.task });
  return out;
}

/** The requests of the last minutes, for the cache-or-thinking choice. */
const sent: SentRequest[] = [];
const KEEP = 8;

/** Asks Gemini 4 Neon once and returns its answer with the cost. */
export async function geminiReview(c: ReviewContext, i: ReviewInput):
Promise<ReviewResult> {
  if (!i.task.trim()) return refuse("the task text is empty");
  const ar = refuseArabic("a Gemini review", i.system, i.task);
  if (ar) return ar;
  const p = parts(i);
  if (!Array.isArray(p)) return p;
  const base = `${GOOGLE_BASE}/models/${GEMINI_REVIEW_MODEL}`
    + ":generateContent";
  const now = (c.now ?? Date.now)();
  const pick = reviewConfig(GEMINI_REVIEW_MODEL, i.phase, i.system, p, sent,
    now);
  sent.push({ at: now, model: GEMINI_REVIEW_MODEL, system: i.system,
    parts: p });
  if (sent.length > KEEP) sent.shift();
  let res;
  try {
    res = await c.http({ method: "POST",
      url: c.relay === undefined ? base : viaRelay(c.relay, base),
      headers: { "content-type": "application/json",
        "user-agent": REVIEW_USER_AGENT,
        ...(c.relay === undefined ? { "x-goog-api-key": c.key } : {}) },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: i.system }] },
        contents: [{ role: "user", parts: p }],
        generationConfig: i.maxOutputTokens === undefined ? pick.config
          : { ...pick.config, maxOutputTokens: Math.min(i.maxOutputTokens,
            Number(pick.config["maxOutputTokens"])) } }) });
  } catch {
    return unknownCharge("google: the call went out and no answer came; "
      + "whether money was taken is not known");
  }
  if (res.status === 401 || res.status === 403) {
    return keyRefused("google", "the google key");
  }
  if (res.status < 200 || res.status > 299) {
    return providerWords(`google ${errorWords(res, c.key)}`);
  }
  return read(res.body);
}

function read(body: Uint8Array): ReviewResult {
  let j: Record<string, any>;
  try { j = JSON.parse(new TextDecoder().decode(body)); } catch {
    return providerWords("google: the answer was not JSON");
  }
  const text = ((j.candidates?.[0]?.content?.parts ?? []) as
    { text?: string; thought?: boolean }[])
    .filter((x) => !x.thought).map((x) => x.text ?? "").join("");
  if (!text.trim()) return providerWords("google: the answer had no text"
    + (j.candidates?.[0]?.finishReason
      ? ` (${j.candidates[0].finishReason})` : ""));
  const u = j.usageMetadata;
  if (typeof u?.promptTokenCount !== "number") return providerWords(
    "google: the answer had no token counts, so no cost");
  // tool-use prompt tokens are input; tokens read from the cache are
  // priced at the cached row (the table of the usage meter)
  const inputTokens: number = u.promptTokenCount
    + (u.toolUsePromptTokenCount ?? 0);
  const cached: number = Math.min(u.cachedContentTokenCount ?? 0,
    inputTokens);
  const thoughtTokens: number = u.thoughtsTokenCount ?? 0;
  const outputTokens: number = u.candidatesTokenCount ?? 0;
  const m = GEMINI_REVIEW_MODEL;
  const micros = priceOf(GEMINI_REVIEW_PRICES, `${m}:in`,
    inputTokens - cached)
    + priceOf(GOOGLE_USAGE_PRICES, `${m}:cached`, cached)
    + priceOf(GEMINI_REVIEW_PRICES, `${m}:out`,
      outputTokens + thoughtTokens);
  return { ok: true, text, model: m, inputTokens, outputTokens,
    thoughtTokens, cachedTokens: cached, costUsd: micros / 1_000_000 };
}
