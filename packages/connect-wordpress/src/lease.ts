// One writing run for a client at a time: in this process by a chain,
// and across processes by the ledger's claim, one conditional write in
// the Store.
import { randomUUID } from "node:crypto";
import { marketingRefuse } from "@payroll/marketing/marketing";
import type { Ans } from "./call";
import type { Ctx } from "./ctx";

const KEY = "wp:writing", LEASE_MS = 15 * 60_000;
const LOOK_MS = 250, LOOKS = 240;
const FREE = { shape: "write", op: "write", steps: {} };

async function alone<T extends object>(ctx: Ctx, client: string,
  f: () => Ans<T>): Ans<T> {
  const l = ctx.o.ledger;
  if (!l) return f();
  const owner = randomUUID();
  for (let i = 0; i < LOOKS; i++) {
    const t = await ctx.o.clock.now();
    const at = t.ok ? Date.parse(t.instant) : Number.NaN;
    if (Number.isNaN(at)) return marketingRefuse("platform-error",
      "the clock gave no time, so nothing was written");
    const c = await l.claim(client, KEY, { ...FREE, owner,
      until: at + LEASE_MS }, at);
    if (c.mine) {
      try { return await f(); }
      finally { await l.put(client, KEY, FREE); }
    }
    await new Promise((r) => setTimeout(r, LOOK_MS));
  }
  return marketingRefuse("platform-error", "another run is writing to "
    + "this site; repeat the call shortly");
}

/** Takes the client's turns one after another. */
export function turnsOf(ctx: Ctx) {
  const turns = new Map<string, Promise<unknown>>();
  return <T extends object>(client: string, f: () => Ans<T>): Ans<T> => {
    const run = (turns.get(client) ?? Promise.resolve())
      .then(() => alone(ctx, client, f));
    turns.set(client, run.catch(() => undefined));
    return run;
  };
}
