// The owner's page of waiting change orders (LEDGER 4ea, 4mm): which
// wait for a price, which for payment, and the act that sets a price.
// Only the operator reads or acts.
import { kit } from "../host";
import { loadServer } from "../load";
import type { Seat } from "../seat";
import { no, yes, type Result } from "./common";

type Change = typeof import("../job-change");
const change = () => loadServer<Change>("job-change.ts");
export type WaitingChange = Extract<Awaited<ReturnType<
  Change["waitingChangeOrders"]>>, { ok: true }>["rows"][number];

const operatorOnly = (seat: Seat) => seat.reader === "operator"
  ? null : no("wrong-role", "Only the owner sets a change order's price.");

/** Every change order waiting for a price or for payment. */
export async function waitingChanges(seat: Seat):
Promise<Result<WaitingChange[]>> {
  const bad = operatorOnly(seat);
  if (bad) return bad;
  const r = await (await change()).waitingChangeOrders(await kit());
  return r.ok ? yes(r.rows) : no(r.code, r.message);
}

/** The owner sets the price of one change order, in AED. */
export async function setChangeOrderPrice(seat: Seat, client: string,
  job: string, n: number, aed: string):
  Promise<{ ok: boolean; code?: string; message?: string }> {
  const bad = operatorOnly(seat);
  if (bad) return bad;
  const r = await (await change()).setChangePrice(await kit(), seat,
    client, job, n, aed);
  return r.ok ? { ok: true } : r;
}
