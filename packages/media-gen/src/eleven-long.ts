// A long text as one steady speech: split at sentence ends within the
// model's request limit, each part asked with the parts before it
// named by request id (the speech page: "previous_request_ids ...
// improve the speech's continuity when splitting up a large task",
// at most 3, and `previous_text` is ignored when ids are sent) and
// the text that follows as `next_text`; then joined by `eleven-join`.
// Parts are made one after another, as each needs the id of the last.
// Read on 2026-12-10 from https://elevenlabs.io/docs/api-reference/
// text-to-speech/convert.md and /docs/cookbooks/text-to-speech/
// request-stitching.md. If a part fails after others were made, the
// failure carries what the made parts cost.
import { emiratiVoiceFault }
  from "../../../tools/lib/national-dress.mjs";
import { refuse } from "./answer";
import { joinAudio } from "./eleven-join";
import { VOICE_MODELS } from "./eleven-models";
import { checkSpeak, speakPart, type SpeakArgs } from "./eleven-speak";
import type { CallContext, Failure } from "./types";

const END = /[.!?؟۔…。]["'”’»)\]]*(?=\s)|\n+/g;

function hardSplit(s: string, limit: number): string[] {
  const out: string[] = [];
  let rest = s.trim();
  while (rest.length > limit) {
    const cut = Math.max(rest.lastIndexOf(" ", limit),
      rest.lastIndexOf("،", limit), rest.lastIndexOf(",", limit));
    const at = cut > limit / 2 ? cut + 1 : limit;
    out.push(rest.slice(0, at).trim());
    rest = rest.slice(at).trim();
  }
  return rest ? [...out, rest] : out;
}

/** Sentences as written, each at most `limit` characters (a longer
 * one is cut at a comma or a space). */
export function sentences(text: string, limit: number): string[] {
  const out: string[] = [];
  let from = 0;
  for (const m of text.matchAll(END)) {
    const end = m.index! + m[0].length;
    out.push(text.slice(from, end));
    from = end;
  }
  out.push(text.slice(from));
  return out.map((s) => s.trim()).filter(Boolean)
    .flatMap((s) => s.length > limit ? hardSplit(s, limit) : [s]);
}

/** Parts of at most `limit` characters, cut only at sentence ends. */
export function splitText(text: string, limit: number): string[] {
  const parts: string[] = [];
  let cur = "";
  for (const s of sentences(text, limit)) {
    if (cur && cur.length + 1 + s.length > limit) {
      parts.push(cur); cur = s;
    } else cur = cur ? `${cur} ${s}` : s;
  }
  return cur ? [...parts, cur] : parts;
}

export type LongArgs = Omit<SpeakArgs, "previousText" | "nextText"
  | "previousRequestIds" | "nextRequestIds"> & {
  /** Most characters one part holds; the model's limit if unset. */
  maxChars?: number; fadeMs?: number;
};
export type LongSpeech = { ok: true; bytes: Uint8Array; extension: string;
  mime: string; cost: number; parts: number; characters: number;
  requestIds: string[] };

const spent = (f: Failure, cost: number): Failure => cost === 0 ? f
  : { ...f, charged: { cost: cost + (f.charged?.cost ?? 0),
    costBasis: "by table" } };

/** Speaks the whole text. */
export async function speakLong(c: CallContext, a: LongArgs):
Promise<LongSpeech | Failure> {
  const probe = checkSpeak({ ...a, text: "x" });
  if (probe) return probe;
  // the whole text first: no part is paid for a text refused later on
  const dialect = emiratiVoiceFault(a.text);
  if (dialect) return refuse(`refused: ${dialect}`);
  const limit = Math.min(a.maxChars ?? Infinity,
    VOICE_MODELS[a.model]!.limit!);
  if (!(limit >= 20)) return refuse("a part holds at least 20 characters");
  const texts = splitText(a.text, limit);
  if (texts.length === 0) return refuse("there is no text to speak");
  const made: Uint8Array[] = [];
  const ids: string[] = [];
  let cost = 0;
  for (const [i, text] of texts.entries()) {
    const got = await speakPart(c, { ...a, text,
      ...(ids.length ? { previousRequestIds: ids.slice(-3) } : {}),
      ...(i + 1 < texts.length ? { nextText: texts[i + 1]! } : {}) });
    if (!got.ok) return spent(got, cost);
    cost += got.cost; made.push(got.bytes);
    if (got.requestId) ids.push(got.requestId);
  }
  const joined = joinAudio(made, a.format, a.fadeMs);
  if (!joined.ok) return spent(joined, cost);
  return { ok: true, bytes: joined.bytes, cost, parts: texts.length,
    extension: a.format.extension, mime: a.format.mime, requestIds: ids,
    characters: texts.reduce((n, t) => n + t.length, 0) };
}
