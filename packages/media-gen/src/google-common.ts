// What the two Google adapters share: the Interactions API call, the
// reading of its answer, and the cost from its reported usage.
// Written from https://ai.google.dev/gemini-api/docs/interactions-overview
// and /api-reference/interactions-api, and /docs/api-errors, read on
// 2026-12-06. One call, never repeated: a repeat is the engine's rule.
import { limited } from "./ask-limit";
import {
  errorWords, keyRefused, providerWords, notSent, unknownCharge,
} from "./answer";
import { assertDoor, geminiHttp } from "./gemini-door";
import { viaRelay } from "./relay";
import type { CallContext, Failure, HttpResponse } from "./types";

export const GOOGLE_BASE = "https://generativelanguage.googleapis.com/v1beta";

type Modal = { modality?: string; tokens?: number };
/** The parts of an Interaction these adapters read. */
export type Interaction = {
  id?: string; status?: string; model?: string;
  steps?: { type?: string; content?: Content[] }[];
  usage?: { total_input_tokens?: number; total_thought_tokens?: number;
    total_output_tokens?: number; output_tokens_by_modality?: Modal[] };
  errors?: { code?: string; message?: string }[];
  output_video?: Content; output_image?: Content;
};
/** One content block: base64 `data` or a `uri`. */
export type Content = { type?: string; mime_type?: string;
  data?: string; uri?: string };

/** Rates for a call, micros a token. */
export type Rates = { input: number; media: number; text: number };

/** The address a Google call goes to: the relay's, when one is set. */
export function googleUrl(c: CallContext, url: string): string {
  return c.relay === undefined ? url : viaRelay(c.relay, url);
}

/** The key header: none when a relay is set, which supplies it. */
export function keyHeader(c: CallContext): Record<string, string> {
  return c.relay === undefined ? { "x-goog-api-key": c.key } : {};
}

/** Makes the one paid call; the key goes in one header only. */
export async function createInteraction(c: CallContext, body: object,
  extra: Record<string, string> = {}):
Promise<{ ok: true; json: Interaction; res: HttpResponse } | Failure> {
  return limited({ jobs: c.jobs, client: c.client, work: c.work,
    url: "interactions", body }, () => interact(c, body, extra),
  (why): Failure => ({ ok: false, code: "render-refused",
    message: `google: ${why}` }));
}

async function interact(c: CallContext, body: object,
  extra: Record<string, string>):
Promise<{ ok: true; json: Interaction; res: HttpResponse } | Failure> {
  let res: HttpResponse;
  const req = { method: "POST" as const,
    url: googleUrl(c, `${GOOGLE_BASE}/interactions`),
    headers: { "content-type": "application/json",
      ...keyHeader(c), ...extra }, body: JSON.stringify(body) };
  assertDoor(req);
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
  try {
    return { ok: true, res, json: JSON.parse(
      new TextDecoder().decode(res.body)) as Interaction };
  } catch { return providerWords("google: the answer was not JSON"); }
}

/** The first content block of a type in an answer. */
export function findContent(j: Interaction, type: string):
Content | undefined {
  const direct = type === "video" ? j.output_video : j.output_image;
  if (direct) return direct;
  for (const s of j.steps ?? []) {
    if (s.type !== "model_output") continue;
    const hit = (s.content ?? []).find((x) => x.type === type);
    if (hit) return hit;
  }
  return undefined;
}

/** The cost from reported usage at the table's rates, rounded up; the
 * tokens of an unnamed modality are priced as media, the dearer. */
export function usageCost(j: Interaction, r: Rates, media: string):
number | null {
  const u = j.usage;
  if (!u || u.total_input_tokens === undefined) return null;
  const by = u.output_tokens_by_modality;
  let out = 0;
  if (by && by.length) {
    for (const m of by) out += (m.tokens ?? 0)
      * (m.modality === media ? r.media : r.text);
  } else out = (u.total_output_tokens ?? 0) * r.media;
  const think = (u.total_thought_tokens ?? 0) * r.text;
  return Math.ceil(u.total_input_tokens * r.input + out + think - 1e-9);
}

/** The provider's words from a failed interaction. */
export function failedWords(j: Interaction): string {
  const e = (j.errors ?? []).map((x) =>
    [x.code, x.message].filter(Boolean).join(": ")).join("; ");
  return `google: the interaction ${j.status ?? "has no status"}${
    e ? ` (${e})` : ""}`;
}
