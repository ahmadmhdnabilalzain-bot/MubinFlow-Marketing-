// What every Higgsfield tool adapter shares: check the input against
// the page's fields, ask for the quote, refuse over the allowance,
// submit once with an idempotency key, poll through the queue client.
// Written from https://docs.higgsfield.ai/docs/concepts/ (requests,
// polling, idempotency, errors, billing) and `POST /estimate/<id>`,
// read on 2026-12-11. The pages do not say whether a quote is billed
// or what a quote costs; the quote is asked before any paid submit.
import { randomUUID } from "node:crypto";
import type { z } from "zod";
import { errorWords, keyRefused, providerWords, refuse } from "./answer";
import { hfFileType } from "./higgsfield-files";
import { runQueued, type QueueSpec } from "./queue-film";
import type { CallContext, Failure, Made } from "./types";

export const HF_API = "https://api.higgsfield.ai";
const MARK = "Higgsfield's terms (section 6.4, 2026-10-23) say it may "
  + "embed watermarks or provenance signals such as C2PA, and does not "
  + "warrant that any is applied or persists";

/** One tool on the public API, as its own page lists it. */
export type HfTool<I> = {
  /** The endpoint id: the path after api.higgsfield.ai. */
  id: string; name: string; page: string; readAt: string;
  schema: z.ZodType<I>;
  /** The request body the page documents, from checked input. */
  body(input: I): object;
  /** What the made file is called in a refusal. */
  noun: string;
  pollMs: number;
};

export type HfToolMade = { ok: true; made: Made } | Failure;

/** Plain words for the first field that failed, no key, no jargon. */
function words(tool: string, e: z.ZodError): Failure {
  const i = e.issues[0];
  const where = i?.path.length ? i.path.join(".") : "the request";
  return refuse(`higgsfield ${tool}: ${where}: ${i?.message ?? "invalid"}; `
    + "nothing was sent");
}

/** Checks the input; the body to send, or a refusal. */
export function hfToolBody<I>(t: HfTool<I>, input: unknown):
{ ok: true; body: object } | Failure {
  const p = t.schema.safeParse(input);
  return p.success ? { ok: true, body: t.body(p.data) }
    : words(t.name, p.error);
}

/** The provider's quote for this body, in micros, rounded up. */
export async function hfToolQuote(c: CallContext, id: string,
  body: object): Promise<number | Failure> {
  let res;
  try {
    res = await c.http({ method: "POST", url: `${HF_API}/estimate/${id}`,
      headers: { "content-type": "application/json",
        authorization: `Key ${c.key}` }, body: JSON.stringify(body) });
  } catch { return refuse("higgsfield: the quote was not answered; "
    + "nothing was sent for making"); }
  if (res.status === 401) return keyRefused("higgsfield", "");
  let usd = NaN;
  try { usd = res.status === 200 ? Number(JSON.parse(
    new TextDecoder().decode(res.body)).usd) : NaN; } catch { /* no */ }
  return Number.isFinite(usd) ? Math.ceil(usd * 1_000_000 - 1e-6)
    : providerWords(`higgsfield ${errorWords(res, c.key)}: no quote`);
}

/** What the quote for this input is: nothing is made or paid. */
export async function estimateHfTool<I>(c: CallContext, t: HfTool<I>,
  input: unknown): Promise<{ ok: true; micros: number } | Failure> {
  const b = hfToolBody(t, input);
  if (!b.ok) return b;
  const q = await hfToolQuote(c, t.id, b.body);
  return typeof q === "number" ? { ok: true, micros: q } : q;
}

const spec = (c: CallContext, t: HfTool<any>, body: object): QueueSpec => ({
  hosts: ["api.higgsfield.ai"], submitUrl: `${HF_API}/${t.id}`,
  headers: { "content-type": "application/json",
    "idempotency-key": randomUUID(),
    "hf-expires-after": String(Math.max(3600,
      Math.floor(c.keepSeconds ?? 3600))) },
  body, noun: t.noun, cancelMethod: "POST",
  addresses: (j) => j.request_id && j.status_url && j.cancel_url
    ? { id: j.request_id, status: j.status_url, result: j.status_url,
      cancel: j.cancel_url } : null,
  state: (j) => j.status === "completed" ? "done"
    : ["failed", "nsfw", "canceled"].includes(j.status)
      ? { failed: `${j.status}${j.error ? ` (${j.error})` : ""}` }
      : "waiting",
  fileUrl: (j) => j.video?.url, pollMs: t.pollMs,
});

/** Runs a tool: check, quote, refuse over `maxMicros`, one submit. */
export async function runHfTool<I>(c: CallContext, t: HfTool<I>,
  input: unknown, maxMicros: number): Promise<HfToolMade> {
  if (!Number.isFinite(maxMicros) || maxMicros <= 0) return refuse(
    `higgsfield ${t.name}: no allowance was given; nothing was sent`);
  const e = await estimateHfTool(c, t, input);
  if (!e.ok) return e;
  if (e.micros > maxMicros) return refuse(`higgsfield quotes ${e.micros} `
    + `millionths of a dollar for ${t.name}; the allowance is `
    + `${maxMicros}: nothing was made`);
  const b = hfToolBody(t, input);
  if (!b.ok) return b;
  const got = await runQueued(c, spec(c, t, b.body), "higgsfield");
  if (!got.ok) return got;
  return { ok: true, made: { bytes: got.got.bytes, mark: MARK,
    extension: hfFileType(got.got.bytes), model: t.id, cost: e.micros,
    costBasis: "quote", providerRequestId: got.got.id } };
}
