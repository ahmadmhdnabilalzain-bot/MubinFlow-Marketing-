// The batch path of the metered session (LEDGER 4ma): a step with no
// live answer to wait for, and a single request, is sent to the
// Messages Batches endpoint, which prices it at half and answers
// within a day. Page: platform.claude.com/docs/en/build-with-claude/
// batch-processing.
// One request in a batch of one; the batch is looked at until its
// processing status is "ended", then its single result is read.
// The batch's id is kept, under the run and a hash of the request,
// before the first look: a restart looks at the same batch and never
// sends or pays again. It is forgotten once the run's end is recorded.
// A batch that ends errored or expired is asked again, live.
import { createHash } from "node:crypto";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { SessionEnd, SessionRequest } from "@payroll/marketing-runner";
import { costOf, type ModelPrice } from "./vendor-data";

export const BATCH_URL = "https://api.anthropic.com/v1/messages/batches";
/** The fraction of the price a batch call is charged. */
export const BATCH_RATE = 0.5;

type Json = Record<string, any>;
export type BatchHttp = (r: { method: "GET" | "POST"; url: string;
  headers: Record<string, string>; body?: string; signal: AbortSignal }) =>
Promise<{ status: number; body: string }>;

/** Where the ids of batches not yet recorded are kept. */
export type BatchKeep = { get(key: string): Promise<string | undefined>;
  put(key: string, id: string): Promise<void>;
  drop(key: string): Promise<void> };

/** The queue's own table of them. */
export const pgBatchKeep = (db: SqlRunner): BatchKeep => ({
  get: async (key) => {
    const r = await db.query("select batch_id from queue_batches where "
      + "key = $1", [key]);
    return r.rows[0] ? String(r.rows[0].batch_id) : undefined;
  },
  put: async (key, id) => {
    await db.query("insert into queue_batches values ($1, $2) on conflict "
      + "(key) do update set batch_id = excluded.batch_id", [key, id]);
  },
  drop: async (key) => {
    await db.query("delete from queue_batches where key = $1", [key]);
  },
});

/** What the batch needs from the session: the seam, the headers, how
 * long to wait between looks and at most how many looks. */
export type BatchEnv = { http: BatchHttp; headers: Record<string, string>;
  sleep: (ms: number) => Promise<void>; everyMs: number; looks: number;
  keep: BatchKeep };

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

/** Sends the request, or finds the batch already sent for it. */
async function batchOf(e: BatchEnv, r: SessionRequest, key: string,
  payload: string): Promise<string | SessionEnd> {
  const had = await e.keep.get(key);
  if (had) return had;
  const made = await e.http({ method: "POST", url: BATCH_URL,
    headers: e.headers, signal: r.signal, body: JSON.stringify({
      requests: [{ custom_id: "step", params: JSON.parse(payload) }] }) });
  if (made.status !== 200) return fail(`batch refused: ${made.status}`);
  const id = String(JSON.parse(made.body).id ?? "");
  if (!/^msgbatch_\w+$/.test(id)) return fail("batch has no id");
  await e.keep.put(key, id);
  return id;
}

/** Runs one request through the batch endpoint. `payload` is the body
 * of the request as the live call would send it. "live": the batch
 * gave no answer and cost nothing, so the call is to be made live. */
export async function batchRun(e: BatchEnv, r: SessionRequest,
  price: ModelPrice, payload: string): Promise<SessionEnd | "live"> {
  const key = `${r.runKey}:${createHash("sha256").update(payload)
    .digest("hex")}`;
  const id = await batchOf(e, r, key, payload);
  if (typeof id !== "string") return id;
  for (let n = 0; n < e.looks; n++) {
    if (r.signal.aborted) return { ...fail("aborted"), reason: "aborted" };
    const s = await e.http({ method: "GET", url: `${BATCH_URL}/${id}`,
      headers: e.headers, signal: r.signal });
    // the provider no longer holds it: there is nothing to wait for
    if (s.status === 404) return "live";
    if (s.status !== 200) return fail(`batch status: ${s.status}`);
    if (JSON.parse(s.body).processing_status === "ended") {
      const got = await readOne(e, r, price, id);
      if (got === "live" || got.turns === 0) return got;
      return { ...got, recorded: () => e.keep.drop(key) };
    }
    await e.sleep(e.everyMs);
  }
  return fail(`batch ${id} did not end in time`);
}

async function readOne(e: BatchEnv, r: SessionRequest, price: ModelPrice,
  id: string): Promise<SessionEnd | "live"> {
  const x = await e.http({ method: "GET", url: `${BATCH_URL}/${id}/results`,
    headers: e.headers, signal: r.signal });
  if (x.status !== 200) return fail(`batch results: ${x.status}`);
  const line = x.body.split("\n").filter(Boolean).map((l) => JSON.parse(l))
    .find((j: Json) => j.custom_id === "step");
  const type = line?.result?.type;
  if (type === "errored" || type === "expired") return "live";
  if (type !== "succeeded") return fail("batch request "
    + `${type ?? "has no result"}`);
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
