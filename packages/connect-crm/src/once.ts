// Runs a write once for its key. A repeat returns the first outcome
// and touches nothing; the same key for another call is refused; two
// calls with one key at once share one run. The claim is made before
// anything is sent and `pending` is written before the request goes,
// so a request whose answer was lost is never sent again: the key then
// answers `outcome-unknown` until the host reads the record back.
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "@payroll/marketing/marketing";
import type { Code } from "./call";
import type { CrmCtx } from "./ctx";
import { shapeOf, type Entry } from "./ledger";

type Result = MarketingAnswer<Record<string, unknown>, Code>;
type Done = Result & { replayed?: boolean };

/** Refusals that sent nothing and may be tried again with the key. */
const repeatable = (r: { code: Code }) =>
  ["rate-limited", "token-lapsed", "not-connected"].includes(r.code);

/** The shape each running call was started with. */
const shapes = new WeakMap<Promise<unknown>, string>();
/** The first outcome, if the key has one for this very call. */
export async function replay(ctx: CrmCtx, client: string, key: string,
  op: string, input: unknown): Promise<Done | undefined> {
  const e = await ctx.ledger.get(client, key);
  if (!e) return undefined;
  if (e.shape !== shapeOf(op, input)) return marketingRefuse(
    "idempotency-conflict", "that key was used for something else");
  const o = e.outcome;
  if (!o) return undefined;
  return o.ok ? { ...marketingOk(o.value), replayed: true } as Done
    : marketingRefuse(o.code as Code, o.message);
}

export type Mark = { pending(): Promise<void> };

export async function once(ctx: CrmCtx, client: string, key: string,
  op: string, input: unknown, act: (m: Mark) => Promise<Result>):
  Promise<Done> {
  const id = `${client}\n${key}`, shape = shapeOf(op, input);
  const running = ctx.flying.get(id);
  if (running) {
    if (shapes.get(running) !== shape) return marketingRefuse(
      "idempotency-conflict", "that key was used for something else");
    const r = await running as Result;
    return r.ok ? { ...r, replayed: true } : r;
  }
  const job = run(ctx, client, key, op, input, act);
  shapes.set(job, shape);
  ctx.flying.set(id, job);
  try { return await job; } finally { ctx.flying.delete(id); }
}

async function run(ctx: CrmCtx, client: string, key: string, op: string,
  input: unknown, act: (m: Mark) => Promise<Result>): Promise<Done> {
  const shape = shapeOf(op, input);
  const { entry: e } = await ctx.ledger.claim(client, key,
    { shape, op });
  if (e.shape !== shape) return marketingRefuse("idempotency-conflict",
    "that key was used for something else");
  const seen = await replay(ctx, client, key, op, input);
  if (seen) return seen;
  if (e.step === "pending") {
    e.outcome = { ok: false, code: "outcome-unknown", message:
      "an earlier call with this key lost its answer; it is not sent "
      + "again. Read the record back, then use a new key." };
    await ctx.ledger.put(client, key, e);
    return marketingRefuse("outcome-unknown", e.outcome.message);
  }
  const m: Mark = { pending: async () => {
    e.step = "pending"; await ctx.ledger.put(client, key, e);
  } };
  const r = await act(m);
  if (!r.ok && r.code === "outcome-unknown") return r;
  delete e.step;
  if (r.ok) {
    const { ok: _o, ...value } = r;
    e.outcome = { ok: true, value };
  } else if (!repeatable(r)) {
    e.outcome = { ok: false, code: r.code, message: r.message };
  }
  await ctx.ledger.put(client, key, e);
  return r.ok ? { ...r, replayed: false } : r;
}
