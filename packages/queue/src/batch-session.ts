// The batch path of the metered session (LEDGER 4ma): a step with no
// live answer to wait for, and a single request, is sent to the
// Messages Batches endpoint, which prices it at half and answers
// within a day. Page: platform.claude.com/docs/en/build-with-claude/
// batch-processing.
// One request in a batch of one; the batch is looked at until its
// processing status is "ended", then its single result is read.
import type { SessionEnd, SessionRequest } from "@payroll/marketing-runner";
import { costOf, type ModelPrice } from "./vendor-data";

export const BATCH_URL = "https://api.anthropic.com/v1/messages/batches";
/** The fraction of the price a batch call is charged. */
export const BATCH_RATE = 0.5;

type Json = Record<string, any>;
export type BatchHttp = (r: { method: "GET" | "POST"; url: string;
  headers: Record<string, string>; body?: string; signal: AbortSignal }) =>
Promise<{ status: number; body: string }>;

/** What the batch needs from the session: the seam, the headers, how
 * long to wait between looks and at most how many looks. */
export type BatchEnv = { http: BatchHttp; headers: Record<string, string>;
  sleep: (ms: number) => Promise<void>; everyMs: number; looks: number };

const zero = () => ({ inputTokens: 0, outputTokens: 0, cachedTokens: 0 });
const fail = (error: string): SessionEnd => ({ reason: "error", turns: 0,
  usage: zero(), costMicros: 0, error, batch: true });

/** The cost of a batch reply: the price of its tokens, halved. */
export function batchCost(price: ModelPrice, u: Json): number {
  return Math.round(BATCH_RATE * costOf(price, {
    input: u.input_tokens ?? 0, output: u.output_tokens ?? 0,
    cacheWrite: u.cache_creation_input_tokens ?? 0,
    cacheRead: u.cache_read_input_tokens ?? 0 }));
}

/** Runs one request through the batch endpoint. `payload` is the body
 * of the request as the live call would send it. */
export async function batchRun(e: BatchEnv, r: SessionRequest,
  price: ModelPrice, payload: string): Promise<SessionEnd> {
  const made = await e.http({ method: "POST", url: BATCH_URL,
    headers: e.headers, signal: r.signal, body: JSON.stringify({
      requests: [{ custom_id: "step", params: JSON.parse(payload) }] }) });
  if (made.status !== 200) return fail(`batch refused: ${made.status}`);
  const id = String(JSON.parse(made.body).id ?? "");
  if (!/^msgbatch_\w+$/.test(id)) return fail("batch has no id");
  for (let n = 0; n < e.looks; n++) {
    if (r.signal.aborted) return { ...fail("aborted"), reason: "aborted" };
    const s = await e.http({ method: "GET", url: `${BATCH_URL}/${id}`,
      headers: e.headers, signal: r.signal });
    if (s.status !== 200) return fail(`batch status: ${s.status}`);
    if (JSON.parse(s.body).processing_status === "ended") {
      return readOne(e, r, price, id);
    }
    await e.sleep(e.everyMs);
  }
  return fail(`batch ${id} did not end in time`);
}

async function readOne(e: BatchEnv, r: SessionRequest, price: ModelPrice,
  id: string): Promise<SessionEnd> {
  const x = await e.http({ method: "GET", url: `${BATCH_URL}/${id}/results`,
    headers: e.headers, signal: r.signal });
  if (x.status !== 200) return fail(`batch results: ${x.status}`);
  const line = x.body.split("\n").filter(Boolean).map((l) => JSON.parse(l))
    .find((j: Json) => j.custom_id === "step");
  if (line?.result?.type !== "succeeded") return fail("batch request "
    + `${line?.result?.type ?? "has no result"}`);
  const m: Json = line.result.message, u: Json = m.usage ?? {};
  for (const b of Array.isArray(m.content) ? m.content : []) {
    if (b.type === "text" && b.text) r.emit({ kind: "message",
      text: String(b.text) });
  }
  const usage = { inputTokens: (u.input_tokens ?? 0)
    + (u.cache_creation_input_tokens ?? 0),
  outputTokens: u.output_tokens ?? 0,
  cachedTokens: u.cache_read_input_tokens ?? 0 };
  const costMicros = batchCost(price, u);
  r.emit({ kind: "turn", turns: 1, costMicros, usage: { ...usage } });
  if (m.stop_reason === "max_tokens") return { ...fail("the reply was cut "
    + "at max_tokens"), turns: 1, usage, costMicros };
  return { reason: "finished", turns: 1, usage, costMicros, batch: true };
}
