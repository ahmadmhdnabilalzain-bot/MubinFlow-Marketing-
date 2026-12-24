// Speech to text from ElevenLabs Scribe v3 (`scribe_v3`), with word
// times and speaker labels. Written from
// https://elevenlabs.io/docs/api-reference/speech-to-text/convert and
// https://elevenlabs.io/pricing/api, read on 2026-12-10. The call is
// POST /v1/speech-to-text, a multipart form (`model_id`, `file`,
// `language_code`, `diarize`, `timestamps_granularity`, `keyterms`,
// `tag_audio_events`); the key goes in `xi-api-key` alone. The answer
// holds `language_code`, `language_probability`, `audio_duration_secs`
// and `words`, each with `text`, `start`, `end`, `type` (word,
// spacing or audio_event), `speaker_id` and `logprob`. The page names
// no Gulf form of Arabic: `ar` is asked and the service decides.
import { limited } from "./ask-limit";
import {
  errorWords, keyRefused, providerWords, refuse, notSent, unknownCharge,
} from "./answer";
import { ELEVEN_BASE } from "./eleven-common";
import { priceOf } from "./prices";
import { SCRIBE_PRICES, SCRIBE_TERMS_SURCHARGE } from "./prices-stt";
import type { SttAudio, SttContext, SttOptions, SttResult, SttWord }
  from "./stt-types";

export const SCRIBE_MODEL = "scribe_v3";
const BAD_TERM = /[<>{}[\]\\]/;

/** Refuses key terms the page does not allow: at most 1000, each at
 * most 50 characters and 5 words, none with `<>{}[]\`. */
export function checkTerms(terms: string[]): string | null {
  if (terms.length > 1000) return "scribe takes 1000 key terms at most";
  for (const t of terms) {
    if (t.length === 0 || t.length > 50 || BAD_TERM.test(t)
      || t.trim().split(/\s+/).length > 5) {
      return `scribe does not take the key term "${t.slice(0, 20)}"`;
    }
  }
  return null;
}

/** The multipart body: text fields, then the file. */
export function multipart(boundary: string, fields: [string, string][],
  file: SttAudio): Uint8Array {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  for (const [k, v] of fields) {
    parts.push(enc.encode(`--${boundary}\r\nContent-Disposition: `
      + `form-data; name="${k}"\r\n\r\n${v}\r\n`));
  }
  parts.push(enc.encode(`--${boundary}\r\nContent-Disposition: form-data;`
    + ` name="file"; filename="${file.name.replace(/[^\w.-]/g, "_")}"`
    + `\r\nContent-Type: ${file.mime}\r\n\r\n`));
  parts.push(file.bytes, enc.encode(`\r\n--${boundary}--\r\n`));
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

type RawWord = { text?: string; start?: number; end?: number;
  type?: string; speaker_id?: string; logprob?: number };

/** The words of an answer: spoken words only, spacing and sound tags
 * dropped; a word with bad times is a fault in the answer. */
export function scribeWords(raw: RawWord[]): SttWord[] | null {
  const out: SttWord[] = [];
  for (const w of raw) {
    if (w.type !== undefined && w.type !== "word") continue;
    if (typeof w.text !== "string" || typeof w.start !== "number"
      || typeof w.end !== "number" || !(w.end >= w.start)
      || w.start < 0) return null;
    out.push({ text: w.text, start: w.start, end: w.end,
      ...(w.speaker_id ? { speaker: w.speaker_id } : {}),
      ...(typeof w.logprob === "number"
        ? { confidence: Math.min(1, Math.exp(w.logprob)) } : {}) });
  }
  return out;
}

/** Reads the speech in `audio` with Scribe; one call, never repeated. */
export async function scribeTranscribe(c: SttContext, audio: SttAudio,
  o: SttOptions = {}): Promise<SttResult> {
  const bad = o.terms ? checkTerms(o.terms) : null;
  if (bad) return refuse(bad);
  if (audio.bytes.length === 0) return refuse("the audio is empty");
  const fields: [string, string][] = [["model_id", SCRIBE_MODEL],
    ["timestamps_granularity", "word"], ["tag_audio_events", "false"],
    ["diarize", o.speakers ? "true" : "false"]];
  if (o.language) fields.push(["language_code", o.language]);
  for (const t of o.terms ?? []) fields.push(["keyterms", t]);
  const boundary = `----mf${Math.random().toString(36).slice(2)}`;
  const send = async (): Promise<SttResult> => {
    let res;
    try {
      res = await c.http({ method: "POST",
        url: `${ELEVEN_BASE}/v1/speech-to-text`,
        headers: { "xi-api-key": c.key,
          "content-type": `multipart/form-data; boundary=${boundary}` },
        bytes: multipart(boundary, fields, audio) });
    } catch (e) {
      return notSent("elevenlabs", e)
        ?? unknownCharge("elevenlabs: the call went out and no answer "
        + "came; whether money was taken is not known");
    }
    if (res.status === 401 || res.status === 403) {
      return keyRefused("elevenlabs", "the elevenlabs key");
    }
    if (res.status < 200 || res.status > 299) {
      return providerWords(`elevenlabs ${errorWords(res, c.key)}`);
    }
    return read(res.body, o);
  };
  return limited({ jobs: c.jobs, client: c.client,
    url: "speech-to-text", body: [fields, audio.bytes] }, send,
  (why): SttResult => ({
    ok: false, code: "render-refused", message: `elevenlabs: ${why}` }));
}

function read(body: Uint8Array, o: SttOptions): SttResult {
  let j: Record<string, any>;
  try { j = JSON.parse(new TextDecoder().decode(body)); } catch {
    return providerWords("elevenlabs: the answer was not JSON");
  }
  const words = Array.isArray(j.words) ? scribeWords(j.words) : null;
  if (!words) return providerWords("elevenlabs: the words in the answer "
    + "had no usable times");
  const last = words.length ? words[words.length - 1]!.end : 0;
  const seconds = typeof j.audio_duration_secs === "number"
    ? j.audio_duration_secs : last;
  let cost = priceOf(SCRIBE_PRICES, SCRIBE_MODEL, seconds);
  if (o.terms?.length) cost = Math.ceil(cost * (1 + SCRIBE_TERMS_SURCHARGE));
  return { ok: true, cost, costBasis: "by table", transcript: {
    service: "scribe", model: SCRIBE_MODEL,
    language: typeof j.language_code === "string" ? j.language_code
      : o.language ?? "und",
    ...(typeof j.language_probability === "number"
      ? { languageConfidence: j.language_probability } : {}),
    words, durationSeconds: seconds } };
}
