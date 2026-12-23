// A single model call that holds no tool and that nobody waits for,
// sent through the provider's batch door at half price (LEDGER 4ma). It
// is the same call as the live one: the knowledge door packs it
// (`gatedCommand`), the same rules check the answer, and the usage log
// has a line for the send (no cost yet) and one for the answer. It never
// waits: an answer still in the batch throws `BatchPending`, and the
// step asks again at a later tick. The batch's id, then the answer, are
// kept in the database, so a restart or a repeat pays nothing again.
import { createHash } from "node:crypto";
import {
  batchCost, batchStep, fetchBatch, openKey, priceOf, API_VERSION,
  LATE_MS, MODEL_MAX_OUTPUT, type BatchEnv, type BatchSend,
  type MeteredConfig, type ModelPrice,
} from "@payroll/marketing-queue";
import { BatchPending } from "@payroll/marketing-worker-service";

export type Question = { model: string; system: string; task: string;
  step?: string; files?: unknown[] };
export type Answer = { text: string; costUsd: number | null;
  model: string; callId?: string };

/** The usage gateway's own parts, loaded by the caller. */
export type Gate = {
  step: () => string | undefined;
  command: (spec: object, run: (k: Knowledge) => Promise<object>) =>
  Promise<any>;
  system: (system: string, k: Knowledge) => string;
  task: (task: string, k: Knowledge) => string;
  estimate: (model: string, system: string, task: string) => number;
  units: (usage: object) => object;
  served: (asked: string, got: string[]) => string | undefined;
};
type Knowledge = object;

const ANSWER = "answer:";

const spec = (g: Gate, q: Question, estimate: (k: Knowledge) => number) =>
  ({ provider: "anthropic", model: q.model, query: q.task,
    actionText: `${q.system}\n${q.task}`, askStep: q.step,
    stepKind: q.step === "review" ? "review" : "make",
    estimateUsd: estimate });

/** Sends the call through the door: the body carries what the live
 * call would. */
function sender(g: Gate, q: Question, price: ModelPrice): BatchSend {
  return async (post) => {
    const estimate = (k: Knowledge) =>
      g.estimate(q.model, g.system(q.system, k), q.task) / 2;
    const sent = await g.command(spec(g, q, estimate), async (k) => {
      const made = await post(JSON.stringify({ model: q.model,
        max_tokens: price.maxOutput ?? MODEL_MAX_OUTPUT,
        system: [{ type: "text", text: g.system(q.system, k),
          cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: [{ type: "text",
          text: g.task(q.task, k) }] }] }));
      return { costUsd: 0, units: {}, made };
    });
    return sent.made;
  };
}

/** The answer as the gateway records and checks it. */
async function collect(g: Gate, q: Question, price: ModelPrice,
  id: string, m: Record<string, any>): Promise<Answer> {
  const text = (Array.isArray(m.content) ? m.content : [])
    .filter((b: any) => b.type === "text").map((b: any) => b.text)
    .join("\n");
  const at = g.served(q.model, [String(m.model)]);
  if (!at) throw new Error(`asked for ${q.model}, served by ${m.model}`);
  if (m.stop_reason === "max_tokens") {
    throw new Error("the reply was cut at max_tokens");
  }
  const costUsd = batchCost(price, m.usage ?? {}) / 1e6;
  const got = await g.command(spec(g, q, () => costUsd), async () => ({
    text, costUsd, model: at, requestId: id,
    units: g.units(m.usage ?? {}) }));
  return { text: got.text, costUsd, model: at, callId: got.callId };
}

const keyOf = (scope: string, g: Gate, q: Question) =>
  `ask:${scope}:${g.step() ?? ""}:${createHash("sha256")
    .update(JSON.stringify([q.model, q.system, q.task])).digest("hex")}`;

/** One question for `scope` (the order and its period). `live` makes the
 * normal call: with no key stored, with pictures, or when the batch
 * gave nothing in time. */
export async function batchedAsk(c: MeteredConfig, g: Gate,
  scope: string, q: Question, live: () => Promise<Answer>):
Promise<Answer> {
  const keep = c.batch?.keep, key = keep && await openKey(c);
  if (!keep || !key || q.files?.length) return live();
  const price = priceOf(q.model, c.today(), c.prices);
  if ("refused" in price) return live();
  const at = keyOf(scope, g, q), had = await keep.get(at);
  if (had?.startsWith(ANSWER)) {
    return JSON.parse(had.slice(ANSWER.length)) as Answer;
  }
  const env: BatchEnv = { keep, http: c.batch?.http ?? fetchBatch,
    headers: { "x-api-key": key, "anthropic-version": API_VERSION,
      "content-type": "application/json" },
    sleep: async () => {}, everyMs: 0, looks: 1,
    lateMs: c.batch?.lateMs ?? LATE_MS };
  const got = await batchStep(env, new AbortController().signal, at,
    sender(g, q, price));
  if (got.state === "pending") throw new BatchPending();
  if (got.state === "error") {
    throw got.retry ? new BatchPending() : new Error(got.why);
  }
  let answer: Answer;
  try {
    answer = got.state === "live" ? await live()
      : await collect(g, q, price, got.id, got.message);
  } catch (e) {
    // an answer sent back by a rule or cut short is asked anew
    if (got.state === "done") await keep.drop(at);
    throw e;
  }
  await keep.put(at, ANSWER + JSON.stringify(answer));
  return answer;
}
