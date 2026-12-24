// Speech to text from Gemini, as a second reading to check Scribe
// against. Written from https://ai.google.dev/gemini-api/docs/audio,
// /docs/transcribe, /docs/models/gemini-transcribe-1 and
// /docs/pricing, read on 2026-12-10. The call is
// POST <relay>/generativelanguage.googleapis.com/v1beta/models/
// <model>:generateContent: the audio inline (a request holds 20 MB
// at most, prompt included), a prompt asking for word times as JSON,
// and `responseMimeType: application/json` with a schema. The relay
// holds the key; with no relay the key goes in `x-goog-api-key`. The
// pages list Arabic (Egypt) only for the transcribe model, so the
// check on Gulf speech is a cross-check, not proof. Whether the
// transcribe model gives exact word times on this path is not
// stated; each time is checked on reading and a bad one is refused.
import { limited } from "./ask-limit";
import {
  errorWords, keyRefused, providerWords, refuse, notSent, unknownCharge,
} from "./answer";
import {
  isArabicCode, NO_ARABIC_TRANSCRIBER, refuseArabic,
} from "./arabic-guard";
import { assertDoor, geminiHttp } from "./gemini-door";
import { GOOGLE_BASE } from "./google-common";
import { priceOf } from "./prices";
import {
  GEMINI_AUDIO_TOKENS_A_SECOND, GEMINI_STT_PRICES,
} from "./prices-stt";
import { viaRelay } from "./relay";
import type { SttAudio, SttContext, SttOptions, SttResult, SttWord }
  from "./stt-types";

export const GEMINI_STT_MODEL = "gemini-transcribe-1";
const REQUEST_LIMIT = 20 * 1024 * 1024;

const SCHEMA = { type: "OBJECT", properties: {
  language: { type: "STRING" },
  words: { type: "ARRAY", items: { type: "OBJECT", properties: {
    text: { type: "STRING" }, start: { type: "NUMBER" },
    end: { type: "NUMBER" }, speaker: { type: "STRING" } },
  required: ["text", "start", "end"] } } },
required: ["language", "words"] };

/** The prompt: one JSON object, times in seconds, no rewording. */
export function geminiPrompt(o: SttOptions): string {
  return "Transcribe the speech in this audio word for word. Answer "
    + "with JSON only: {\"language\": the language code, \"words\": "
    + "[{\"text\", \"start\", \"end\"" + (o.speakers ? ", \"speaker\"" : "")
    + "}]}. Times are seconds from the start of the audio, as numbers."
    + (o.language ? ` The language is ${o.language}.` : "")
    + (o.terms?.length ? ` Spell these as given: ${o.terms.join(", ")}.`
      : "");
}

/** Seconds from a number, `12.5`, `12.5s`, `MM:SS.s` or `HH:MM:SS`. */
export function toSeconds(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v !== "string") return null;
  const s = v.trim().replace(/s$/, "");
  if (!/^\d+(:\d+){0,2}(\.\d+)?$/.test(s)) return null;
  return s.split(":").reduce((t, p) => t * 60 + Number(p), 0);
}

/** The words of the answer, or null when any time is unusable. */
export function geminiWords(raw: unknown[]): SttWord[] | null {
  const out: SttWord[] = [];
  for (const w of raw as Record<string, unknown>[]) {
    const start = toSeconds(w?.start), end = toSeconds(w?.end);
    if (typeof w?.text !== "string" || start === null || end === null
      || start < 0 || end < start) return null;
    out.push({ text: w.text, start, end,
      ...(typeof w.speaker === "string" ? { speaker: w.speaker } : {}) });
  }
  return out;
}

/** Reads the speech with Gemini; one call, never repeated. */
export async function geminiTranscribe(c: SttContext, audio: SttAudio,
  o: SttOptions = {}): Promise<SttResult> {
  const model = GEMINI_STT_MODEL;
  if (isArabicCode(o.language)) return refuse(NO_ARABIC_TRANSCRIBER);
  const ar = refuseArabic("a Gemini transcript", ...(o.terms ?? []));
  if (ar) return ar;
  if (audio.bytes.length === 0) return refuse("the audio is empty");
  const data = Buffer.from(audio.bytes).toString("base64");
  if (data.length > REQUEST_LIMIT - 8192) return refuse(
    "gemini takes 20 MB a request inline: the audio is too large");
  const base = `${GOOGLE_BASE}/models/${encodeURIComponent(model)}`
    + ":generateContent";
  const req = { method: "POST" as const,
    url: c.relay === undefined ? base : viaRelay(c.relay, base),
    headers: { "content-type": "application/json",
      ...(c.relay === undefined ? { "x-goog-api-key": c.key } : {}) },
    body: JSON.stringify({ contents: [{ role: "user", parts: [
      { text: geminiPrompt(o) },
      { inline_data: { mime_type: audio.mime, data } }] }],
    generationConfig: { responseMimeType: "application/json",
      responseSchema: SCHEMA, temperature: 0 } }) };
  assertDoor(req);
  const send = async (): Promise<SttResult> => {
    let res;
    try {
      res = await geminiHttp(c, req);
    } catch (e) {
      return notSent("google", e)
        ?? unknownCharge("google: the call went out and no answer came; "
        + "whether money was taken is not known");
    }
    if (res.status === 401 || res.status === 403) {
      return keyRefused("google", "the google key");
    }
    if (res.status < 200 || res.status > 299) {
      return providerWords(`google ${errorWords(res, c.key)}`);
    }
    return read(res.body, model);
  };
  return limited({ jobs: c.jobs, client: c.client,
    url: "generateContent", body: req.body }, send, (why): SttResult => ({
    ok: false, code: "render-refused", message: `google: ${why}` }));
}

function read(body: Uint8Array, model: string): SttResult {
  let text = "", usage: Record<string, number> = {};
  try {
    const j = JSON.parse(new TextDecoder().decode(body));
    text = (j.candidates?.[0]?.content?.parts ?? [])
      .map((p: { text?: string }) => p.text ?? "").join("");
    usage = j.usageMetadata ?? {};
  } catch { return providerWords("google: the answer was not JSON"); }
  let out: { language?: string; words?: unknown[] };
  try { out = JSON.parse(text); } catch {
    return providerWords("google: the words were not valid JSON");
  }
  const words = Array.isArray(out.words) ? geminiWords(out.words) : null;
  if (!words) return providerWords("google: the words in the answer "
    + "had no usable times");
  const seconds = words.length ? words[words.length - 1]!.end : 0;
  const inTok = usage.promptTokenCount
    ?? Math.ceil(seconds * GEMINI_AUDIO_TOKENS_A_SECOND);
  const outTok = usage.candidatesTokenCount ?? words.length * 12;
  const cost = priceOf(GEMINI_STT_PRICES, `${model}:in`, inTok)
    + priceOf(GEMINI_STT_PRICES, `${model}:out`, outTok);
  return { ok: true, cost, costBasis: usage.promptTokenCount === undefined
    ? "by table" : "usage", transcript: { service: "gemini", model,
    language: out.language ?? "und", words, durationSeconds: seconds } };
}
