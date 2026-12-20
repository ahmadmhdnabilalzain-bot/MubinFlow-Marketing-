// LEDGER 4qx: the only way a test pays an order is the way the product
// does: ask the provider for a session, then deliver its signed event
// to the call-back.
import type { jobWorld } from "./job-world";

type World = Awaited<ReturnType<typeof jobWorld>>["w"];

export async function payByEvent(w: World, client: string, id: string) {
  const r = await w.flow.pay(client, id, { success: "/ok", cancel: "/no" });
  if (!r.ok) throw new Error(r.message);
  const session = r.url.split("/").pop() as string;
  const input = w.pending.get(session);
  if (!input) throw new Error("no pending payment");
  const c = w.callPending({ id: `evt-${session}`, kind: "paid", session,
    client, period: input.period, amount: input.amount, currency: "AED" });
  const done = await w.callback(c.body, c.signature);
  if (!done.ok) throw new Error(done.code);
}
