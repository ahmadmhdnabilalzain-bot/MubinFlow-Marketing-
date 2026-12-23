// One renewal of a client's token across processes: the ledger's
// claim is one conditional write in the Store, so one holder wins.
import { randomUUID } from "node:crypto";
import { marketingRefuse } from "@payroll/marketing/marketing";
import type { Ans } from "./api";
import type { SnapCtx } from "./ctx";

const KEY = "renew:token", LEASE_MS = 60_000;
const LOOK_MS = 250, LOOKS = 160;
const FREE = { shape: "renew", op: "renew", steps: {} };

/** Runs `f` while no other process holds the client's renewal; `f`
 * reads the link again, so it sees what the last holder wrote. */
export async function alone<T extends object>(ctx: SnapCtx,
  client: string, now: () => Promise<number | undefined>,
  f: () => Ans<T>): Ans<T> {
  if (!ctx.ledger.claim) return f();
  const owner = randomUUID();
  for (let i = 0; i < LOOKS; i++) {
    const at = await now();
    if (at === undefined) return marketingRefuse("platform-error",
      "the clock gave no time, so nothing was changed");
    const c = await ctx.ledger.claim(client, KEY, { ...FREE, owner,
      until: at + LEASE_MS }, at);
    if (c.mine) {
      try { return await f(); }
      finally { await ctx.ledger.put(client, KEY, FREE); }
    }
    await new Promise((r) => setTimeout(r, LOOK_MS));
  }
  return marketingRefuse("platform-error", "the token is being renewed "
    + "elsewhere; repeat the call shortly");
}
