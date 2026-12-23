// The batch path of the metered session (LEDGER 4ma): a step with no
// live answer to wait for, and a single request, is sent to the
// Messages Batches endpoint, which prices it at half and answers
// within a day. Page: platform.claude.com/docs/en/build-with-claude/
// batch-processing.
// One request in a batch of one; the batch is looked at until its
// processing status is "ended", then its single result is read.
// The intent to send is recorded, under the run and a hash of the request,
// before the send, and the batch's id before the first look: a restart
// looks at the same batch (batch-find.ts finds one whose id was never
// saved) and never sends or pays again. It is forgotten once the run's end
// is recorded.
// A batch that ends errored, expired or cancelled is asked again, live.
// A batch older than `lateMs` is cancelled and, when it has not ended at
// twice that, the call is made live.
// `batchStep` is one look, for a caller that must not wait.
import { createHash } from "node:crypto";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { SessionEnd, SessionRequest } from "@payroll/marketing-runner";
import { BATCH_URL, earlierBatch } from "./batch-find";
import { costOf, type ModelPrice } from "./vendor-data";

export { BATCH_URL };
const INTENT = "intent:";
/** The fraction of the price a batch call is charged. */
export const BATCH_RATE = 0.5;

type Json = Record<string, any>;
export type BatchHttp = (r: { method: "GET" | "POST"; url: string;
  headers: Record<string, string>; body?: string; signal: AbortSignal }) =>
Promise<{ status: number; body: string }>;

/** Where the ids of batches not yet recorded are kept. */
export type BatchKeep = { get(key: string): Promise<string | undefined>;
  put(key: string, id: string): Promise<void>;
  drop(key: string): Promise<void>;
  /** Whether a batch is already some step's. */
  owns(id: string): Promise<boolean> };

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
  owns: async (id) => (await db.query("select 1 from queue_batches where "
    + "batch_id = $1", [id])).rows.length > 0,
});

/** What the batch needs from the session: the seam, the headers, how
 * long to wait between looks and at most how many looks. */
export type BatchEnv = { http: BatchHttp; headers: Record<string, string>;
  sleep: (ms: number) => Promise<void>; everyMs: number; looks: number;
  keep: BatchKeep;
  /** How old a batch may grow before it is given up; unset, any age. */
  lateMs?: number; now?: () => number };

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

/** The request's name in the batch, one for each run and request. */
const customOf = (key: string) => `s-${createHash("sha256").update(key)
  .digest("base64url")}`;

/** Where one look at a request's batch stands. "live": there is no
 * answer and nothing was paid, so the call is to be made live. "retry":
 * the fault may pass, and nothing was sent again. */
export type BatchState =
  | { state: "pending"; id: string }
  | { state: "live" }
  | { state: "error"; why: string; retry?: true }
  | { state: "done"; id: string; message: Json };

/** How the request is sent: `post` puts `payload` (the body of the live
 * call) in a batch of one. A caller may build the payload here, so it is
 * only built when something is sent. */
export type BatchSend = (post: (payload: string) =>
  Promise<{ status: number; body: string }>) =>
  Promise<{ status: number; body: string }>;

/** The batch already sent for the request, or nothing when none was. */
async function sentOf(e: BatchEnv, signal: AbortSignal, key: string):
  Promise<string | BatchState | undefined> {
  const had = await e.keep.get(key);
  if (!had?.startsWith(INTENT)) return had;
  const got = await earlierBatch(e, signal, customOf(key),
    Number(had.slice(INTENT.length)));
  if (got === "none") return undefined;
  if (got === "unknown") return { state: "error", retry: true, why:
    "batch: an earlier send cannot be ruled out yet, so nothing was sent" };
  await e.keep.put(key, got.id);
  return got.id;
}

/** Sends the request, or finds the batch already sent for it. */
async function batchOf(e: BatchEnv, signal: AbortSignal, key: string,
  send: BatchSend): Promise<string | BatchState> {
  const had = await sentOf(e, signal, key);
  if (had !== undefined) return had;
  await e.keep.put(key, `${INTENT}${Date.now()}`);
  const made = await send((payload) => e.http({ method: "POST",
    url: BATCH_URL, headers: e.headers, signal, body: JSON.stringify({
      requests: [{ custom_id: customOf(key),
        params: JSON.parse(payload) }] }) }));
  if (made.status !== 200) {
    // a plain refusal took nothing; a server fault may have
    if (made.status < 500) await e.keep.drop(key);
    return { state: "error", why: `batch refused: ${made.status}` };
  }
  const id = String(JSON.parse(made.body).id ?? "");
  if (!/^msgbatch_\w+$/.test(id)) return { state: "error",
    why: "batch has no id" };
  await e.keep.put(key, id);
  return id;
}

/** A batch past its time is cancelled; past twice its time, left. */
async function late(e: BatchEnv, signal: AbortSignal, id: string,
  status: Json): Promise<BatchState> {
  const age = (e.now ?? Date.now)() - Date.parse(status.created_at);
  if (!(age > (e.lateMs ?? Infinity))) return { state: "pending", id };
  if (status.processing_status !== "canceling") {
    await e.http({ method: "POST", url: `${BATCH_URL}/${id}/cancel`,
      headers: e.headers, signal });
  }
  return age > 2 * e.lateMs! ? { state: "live" } : { state: "pending", id };
}

async function readOne(e: BatchEnv, signal: AbortSignal, id: string,
  custom: string): Promise<BatchState> {
  const x = await e.http({ method: "GET", url: `${BATCH_URL}/${id}/results`,
    headers: e.headers, signal });
  if (x.status !== 200) return { state: "error", retry: true,
    why: `batch results: ${x.status}` };
  const line = x.body.split("\n").filter(Boolean).map((l) => JSON.parse(l))
    // "step": a batch sent before each request had a name of its own
    .find((j: Json) => j.custom_id === custom || j.custom_id === "step");
  const type = line?.result?.type;
  if (type === "errored" || type === "expired" || type === "canceled") {
    return { state: "live" };
  }
  if (type !== "succeeded") return { state: "error",
    why: `batch request ${type ?? "has no result"}` };
  return { state: "done", id, message: line.result.message };
}

/** One look at the request kept under `key`: sends it when nothing was
 * sent, reads its result when the batch has ended, and never waits. */
export async function batchStep(e: BatchEnv, signal: AbortSignal,
  key: string, send: BatchSend): Promise<BatchState> {
  const id = await batchOf(e, signal, key, send);
  if (typeof id !== "string") return id;
  const s = await e.http({ method: "GET", url: `${BATCH_URL}/${id}`,
    headers: e.headers, signal });
  // the provider no longer holds it: there is nothing to wait for
  if (s.status === 404) return { state: "live" };
  if (s.status !== 200) return { state: "error", retry: true,
    why: `batch status: ${s.status}` };
  const status = JSON.parse(s.body);
  return status.processing_status === "ended"
    ? readOne(e, signal, id, customOf(key)) : late(e, signal, id, status);
}

/** The run's end for a batch that answered. */
function ended(r: SessionRequest, price: ModelPrice, m: Json): SessionEnd {
  const u: Json = m.usage ?? {};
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

/** Runs one request through the batch endpoint and waits for it.
 * `payload` is the body of the request as the live call would send it.
 * "live": the batch gave no answer and cost nothing, so the call is to
 * be made live. */
export async function batchRun(e: BatchEnv, r: SessionRequest,
  price: ModelPrice, payload: string): Promise<SessionEnd | "live"> {
  const key = `${r.runKey}:${createHash("sha256").update(payload)
    .digest("hex")}`;
  let id = "";
  for (let n = 0; n < e.looks; n++) {
    if (r.signal.aborted) return { ...fail("aborted"), reason: "aborted" };
    const got = await batchStep(e, r.signal, key,
      (post) => post(payload));
    if (got.state === "live") return "live";
    if (got.state === "error") return fail(got.why);
    if (got.state === "done") {
      const end = ended(r, price, got.message);
      return { ...end, recorded: () => e.keep.drop(key) };
    }
    id = got.id;
    await e.sleep(e.everyMs);
  }
  return fail(`batch ${id} did not end in time`);
}
