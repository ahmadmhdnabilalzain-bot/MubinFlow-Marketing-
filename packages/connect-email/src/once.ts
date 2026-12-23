// Runs a send once for its key. A repeat returns the first outcome and
// touches nothing; the same key for another call is refused; two calls
// with one key at once share one run; a call that stopped part-way
// (a 429, a restart) resumes from its steps. The claim is made before
// anything is sent, and a step is written before its request goes, so
// a request whose answer was lost is never sent again.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
} from "@payroll/marketing/common";
import type { EmailCtx } from "./ctx";
import { shapeOf, type Entry } from "./ledger";
import type { Code } from "./mailgun";

export type Steps = {
  get(name: string): string | undefined;
  /** Claims a recipient: `false` if another run holds or did it. */
  claim(name: string): Promise<boolean>;
  set(name: string, value: string): Promise<void>;
  clear(name: string): Promise<void>;
  /** Reads what every run of this key has done by now. */
  refresh(): Promise<void>;
};
type Result = MarketingAnswer<Record<string, unknown>, Code>;
type Done = Result & { replayed?: boolean };

/** The shape each running call was started with. */
const shapes = new WeakMap<Promise<unknown>, string>();
/** The first outcome, if the key has one for this very call. */
export async function replay(ctx: EmailCtx, client: string, key: string,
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

export async function once(ctx: EmailCtx, client: string, key: string,
  op: string, input: unknown, act: (s: Steps) => Promise<Result>):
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

async function run(ctx: EmailCtx, client: string, key: string, op: string,
  input: unknown, act: (s: Steps) => Promise<Result>): Promise<Done> {
  const shape = shapeOf(op, input);
  const { entry: e } = await ctx.ledger.claim(client, key,
    { shape, op, steps: {} });
  if (e.shape !== shape) return marketingRefuse("idempotency-conflict",
    "that key was used for something else");
  const seen = await replay(ctx, client, key, op, input);
  if (seen) return seen;
  const l = ctx.ledger;
  const steps: Steps = { get: (n) => e.steps[n],
    claim: async (n) => {
      const mine = await l.claimStep(client, key, n);
      if (mine) e.steps[n] = "pending";
      else await steps.refresh();
      return mine;
    },
    set: async (n, v) => {
      await l.setStep(client, key, n, v); e.steps[n] = v;
    },
    clear: async (n) => {
      await l.releaseStep(client, key, n); delete e.steps[n];
    },
    refresh: async () => {
      e.steps = (await l.get(client, key))?.steps ?? e.steps;
    } };
  const r = await act(steps);
  if (!r.ok) return r;
  // A stop is never final, and nor is an answer while a recipient is
  // still `pending`: another run may yet send, or let them go.
  await steps.refresh();
  if (!Object.values(e.steps).includes("pending")) {
    const { ok: _o, ...value } = r;
    await l.close(client, key, { ok: true, value });
  }
  return { ...r, replayed: false };
}

export type { Entry };
