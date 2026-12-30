// The model provider's metered interface, behind the runner's
// `ModelSession`. Written from the provider's own public pages, read
// on 2026-12-07:
//   https://platform.claude.com/docs/en/api/messages
//   https://platform.claude.com/docs/en/api/errors
//   https://platform.claude.com/docs/en/api/rate-limits
//   https://platform.claude.com/docs/en/build-with-claude/prompt-caching
//   https://platform.claude.com/docs/en/about-claude/pricing
// One POST to `https://api.anthropic.com/v1/messages` for each turn. The
// key goes in the header `x-api-key` with no word before it; the
// version in `anthropic-version` is the one the pages' own examples
// show. Prompt caching: `cache_control: {"type":"ephemeral"}` on the
// system block and on the last block of the newest message (two of
// the four breakpoints the page allows; a prompt under the model's
// minimum is simply not cached, with no error). Cost is the usage
// fields times the price table. A 429 or 529 is data: the session
// waits at least `retry-after` seconds, longer each time, up to eight
// times, tells `onSlowDown`, and then ends in the provider's words. A
// 500, 502 or 503 asks for the same turn again, three times, so the
// turns already paid for are kept.
// NOT FOUND on the pages: whether a long non-streamed request is
// refused for its length; and the server tool type strings were read
// from a summary of the page, so the live proof must confirm them.
import { quietWatch, toolGuard } from "../../runner/src/quiet";
import type {
  MarketingAdapterCapability, MarketingSecrets,
} from "@payroll/marketing/marketing";
import type {
  ModelSession, RunUsage, SessionEnd, SessionRequest,
} from "@payroll/marketing-runner";
import { batchRun, type BatchHttp, type BatchKeep }
  from "./batch-session";
import { costOf, MODEL_MAX_OUTPUT, priceOf, type ModelPrice,
  type PriceTable } from "./vendor-data";
import { gatedFetch } from "../../../tools/lib/usage.mjs";
import { UNREADABLE, type AnswerKeep } from "./kept-answers";

export const API_URL = "https://api.anthropic.com/v1/messages";
export const API_VERSION = "2026-10-21";
const NATIVE = { web_search: "web_search_20260318",
  web_fetch: "web_fetch_20260318" } as const;

/** One call to the provider, and what came back; no key in either's
 * log. */
export type MeteredHttp = (r: { url: string; headers:
Record<string, string>; body: string; signal: AbortSignal }) =>
Promise<{ status: number; headers: Record<string, string>; body: string }>;

/** The default seam: the platform's `fetch`. */
export const fetchMetered: MeteredHttp = async (r) => {
  const x = await gatedFetch(r.url, { method: "POST", headers: r.headers,
    body: r.body, signal: r.signal });
  return { status: x.status, headers: Object.fromEntries(x.headers),
    body: await x.text() };
};

/** The batch seam by default: the platform's `fetch`. */
const fetchBatch: BatchHttp = async (r) => {
  const x = await gatedFetch(r.url, { method: r.method, headers: r.headers,
    ...(r.body === undefined ? {} : { body: r.body }), signal: r.signal });
  return { status: x.status, body: await x.text() };
};

export type MeteredConfig = {
  http?: MeteredHttp; secrets: MarketingSecrets;
  cap: MarketingAdapterCapability; holder: string;
  /** Set only by a test; unset, `org/gate.json` says (4us). */
  goLive?: boolean;
  /** The secret's name for messages, and its reference. */
  key: { name: string; ref?: string };
  prices: PriceTable; today: () => string;
  sleep?: (ms: number) => Promise<void>;
  onSlowDown?: (retryAfterSec?: number) => void | Promise<void>;
  /** Asked before each call; false ends the run as limited. */
  gate?: (turn: number) => Promise<boolean>;
  maxTokens?: number;
  /** Where each answer of a run is kept until its end is written. */
  answers?: AnswerKeep;
  /** The seam of the batch path (LEDGER 4ma), `fetch` if unset, and
   * how it is looked at: every `everyMs`, at most `looks` times. */
  batch?: { http?: BatchHttp; everyMs?: number; looks?: number;
    /** Where a sent batch's id is kept; with none, nothing is batched,
     * for a restart would pay twice. */
    keep?: BatchKeep };
};

type Json = Record<string, any>;

async function openKey(c: MeteredConfig): Promise<string | null> {
  if (!c.key.ref) return null;
  try {
    const r = await c.secrets.open(c.holder, c.key.ref, c.cap);
    return r.ok && r.value.length > 0 ? r.value : null;
  } catch { return null; }
}

const zero = (): RunUsage => ({ inputTokens: 0, outputTokens: 0,
  cachedTokens: 0 });

/** Cuts a key out of a provider's words. */
function words(text: string, key: string): string {
  return text.split(key).join("[key]").slice(0, 300);
}

function body(r: SessionRequest, msgs: Json[], max: number): string {
  const tools: Json[] = r.tools.map((t) => ({ name: t.name,
    description: t.description, input_schema: { type: "object",
      ...t.inputSchema } }));
  for (const n of r.native) tools.push({ type: NATIVE[n], name: n });
  return JSON.stringify({ model: r.model, max_tokens: max,
    system: [{ type: "text", text: r.system,
      cache_control: { type: "ephemeral" } }],
    messages: msgs, ...(tools.length ? { tools } : {}) });
}

function marked(msgs: Json[]): Json[] {
  return msgs.map((m, i) => {
    if (i !== msgs.length - 1 || !Array.isArray(m.content)) return m;
    const c = [...m.content];
    const last = { ...c[c.length - 1], cache_control: { type: "ephemeral" } };
    return { ...m, content: [...c.slice(0, -1), last] };
  });
}

const fin = (reason: SessionEnd["reason"], turns: number, usage: RunUsage,
  costMicros: number, error?: string): SessionEnd =>
  ({ reason, turns, usage, costMicros, ...(error ? { error } : {}) });

/** Adds a reply's usage to the run's; the cost of that reply. */
function tally(price: ModelPrice, u: Json, usage: RunUsage): number {
  usage.inputTokens += (u.input_tokens ?? 0)
    + (u.cache_creation_input_tokens ?? 0);
  usage.outputTokens += u.output_tokens ?? 0;
  usage.cachedTokens += u.cache_read_input_tokens ?? 0;
  return costOf(price, { input: u.input_tokens ?? 0,
    output: u.output_tokens ?? 0,
    cacheWrite: u.cache_creation_input_tokens ?? 0,
    cacheRead: u.cache_read_input_tokens ?? 0 });
}

/** The provider's metered interface as a model session. */
export function meteredSession(c: MeteredConfig): ModelSession {
  const http = c.http ?? fetchMetered;
  const sleep = c.sleep ?? ((ms) => new Promise((f) => setTimeout(f, ms)));
  return { async run(asked: SessionRequest): Promise<SessionEnd> {
    const r = { ...asked,
      dispatch: toolGuard(asked.dispatch, asked.limits) };
    const key = await openKey(c);
    if (!key) return fin("error", 0, zero(), 0,
      `not-connected: the secret "${c.key.name}" is missing`);
    const price = priceOf(r.model, c.today(), c.prices);
    if ("refused" in price) return fin("error", 0, zero(), 0,
      price.refused);
    const msgs: Json[] = [{ role: "user", content: [{ type: "text",
      text: r.first }] }];
    const keep = c.batch?.keep;
    if (r.batch && keep && r.runKey && r.tools.length === 0
      && r.native.length === 0) {
      const got = await batchRun({ keep, http: c.batch?.http ?? fetchBatch,
        headers: { "x-api-key": key, "anthropic-version": API_VERSION,
          "content-type": "application/json" }, sleep,
        everyMs: c.batch?.everyMs ?? 60_000,
        looks: c.batch?.looks ?? 1440 }, r, price,
      body(r, marked(msgs), c.maxTokens
        ?? price.maxOutput ?? MODEL_MAX_OUTPUT));
      if (got !== "live") return got;
    }
    const usage = zero();
    let cost = 0, turns = 0;
    for (;;) {
      const stop = await before(c, r, turns, usage, cost);
      if (stop) return stop;
      const a = await post(http, sleep, c, key, r, body(r, marked(msgs),
        c.maxTokens
          ?? price.maxOutput ?? MODEL_MAX_OUTPUT));
      if ("error" in a) return fin("error", turns, usage, cost, a.error);
      turns += 1;
      cost += tally(price, a.json.usage ?? {}, usage);
      r.emit({ kind: "turn", turns, costMicros: cost,
        usage: { ...usage } });
      const next = await follow(r, a.json, msgs);
      if (next === "finished") return fin("finished", turns, usage, cost);
      if (next === "cut") return fin("error", turns, usage, cost,
        "the reply was cut at max_tokens");
      // no money limit on a Claude run (LEDGER 4ui): the cost is
      // reported on each turn and flagged in the end record
    }
  } };
}

/** Whether the run may take another turn; the end if not. */
async function before(c: MeteredConfig, r: SessionRequest, turns: number,
  usage: RunUsage, cost: number): Promise<SessionEnd | null> {
  if (r.signal.aborted) return fin("aborted", turns, usage, cost);
  if (turns >= r.limits.maxTurns) return fin("max-turns", turns, usage,
    cost);
  if (c.gate && !await c.gate(turns + 1)) return fin("error", turns,
    usage, cost, "limit: a vendor limit stops the run");
  return null;
}

/** Times a "slow down" answer is waited out: each wait at least the
 * provider's own and longer than the last, up to a minute; the run's
 * time limit still ends a stuck one. */
const SLOW_TRIES = 8;
/** Times a passing fault of the provider is asked again. */
const FAULT_TRIES = 3;
const FAULTS = new Set([500, 502, 503]);
const LONGEST_WAIT_SEC = 60;

const waitSec = (after: number, tries: number): number => Math.max(
  Number.isFinite(after) ? after : 0,
  Math.min(2 ** tries, LONGEST_WAIT_SEC));

async function post(http: MeteredHttp, sleep: (ms: number) => Promise<void>,
  c: MeteredConfig, key: string, r: SessionRequest, payload: string):
Promise<{ json: Json } | { error: string }> {
  const keep = r.runKey ? c.answers : undefined;
  const had = await keep?.get(r.runKey!, payload);
  if (had === UNREADABLE) {
    return { error: "a kept answer of this run cannot be read: it waits, "
      + "and nothing is asked again" };
  }
  if (had !== undefined) return { json: JSON.parse(had) as Json };
  for (let tries = 0, faults = 0; ; tries++) {
    let x;
    const ctl = new AbortController();
    let silent = false;
    const quiet = quietWatch(r.limits, () => { silent = true; ctl.abort(); });
    try {
      x = await http({ url: API_URL, body: payload,
        signal: AbortSignal.any([r.signal, ctl.signal]),
        headers: { "x-api-key": key, "anthropic-version": API_VERSION,
          "content-type": "application/json" } });
    } catch (e) {
<<<<<<< HEAD
      return { error: words(String((e as Error).message), key) };
    }
    if (x.status === 200) {
      // kept before anything is made of it; a disk that will not take it
      // does not lose the answer in hand
      await keep?.put(r.runKey!, payload, x.body).catch((e) =>
        console.error(`[model] an answer could not be kept: ${String(e)}`));
      return { json: JSON.parse(x.body) as Json };
    }
||||||| merged common ancestors
      return { error: words(String((e as Error).message), key) };
    }
    if (x.status === 200) return { json: JSON.parse(x.body) as Json };
=======
      if (!silent || r.signal.aborted) {
        return { error: words(String((e as Error).message), key) };
      }
      // the same turns are asked again; nothing before them is redone
      r.emit({ kind: "waiting" });
      tries--;
      continue;
    } finally { quiet.done(); }
    if (x.status === 200) return { json: JSON.parse(x.body) as Json };
>>>>>>> origin/claude/w-fourth-join
    if (FAULTS.has(x.status) && faults < FAULT_TRIES && !r.signal.aborted) {
      await sleep(waitSec(Number(x.headers["retry-after"]), faults++) * 1000);
      continue;
    }
    if ((x.status === 429 || x.status === 529) && tries < SLOW_TRIES
      && !r.signal.aborted) {
      const after = Number(x.headers["retry-after"]);
      await c.onSlowDown?.(Number.isFinite(after) ? after : undefined);
      await sleep(waitSec(after, tries) * 1000);
      continue;
    }
    if (x.status === 429 || x.status === 529) {
      await c.onSlowDown?.(Number(x.headers["retry-after"]) || undefined);
    }
    return { error: `provider answered ${x.status}: ${words(x.body, key)}` };
  }
}

/** Handles the reply's blocks; answers whether the run goes on. */
async function follow(r: SessionRequest, j: Json, msgs: Json[]):
Promise<"more" | "finished" | "cut"> {
  const blocks: Json[] = Array.isArray(j.content) ? j.content : [];
  msgs.push({ role: "assistant", content: blocks });
  const results: Json[] = [];
  for (const b of blocks) {
    if (b.type === "text" && b.text) r.emit({ kind: "message",
      text: String(b.text) });
    else if (b.type === "tool_use") {
      const out = await r.dispatch(String(b.name), b.input);
      results.push({ type: "tool_result", tool_use_id: b.id,
        content: out.text });
    } else if (b.type === "server_tool_use") {
      r.emit({ kind: "native", name: b.name === "web_fetch" ? "web_fetch"
        : "web_search", input: b.input, answer: "" });
    }
  }
  if (j.stop_reason === "max_tokens") return "cut";
  if (results.length) {
    msgs.push({ role: "user", content: results });
    return "more";
  }
  return j.stop_reason === "pause_turn" ? "more" : "finished";
}
