// A client with a website order and its open page, the provider's signed
// word for it, and who was started and told.
import {
  handleCallback, marketingPriceTableOf, type CallbackDeps, type Order,
} from "../src";
import { PERIOD, signedUp, world } from "./kit";

export const URLS = { success: "/ok", cancel: "/no" };
const price = (website: string) => marketingPriceTableOf({ website,
  "logo-identity": website });

export async function ordered(service = "website") {
  const prices = { ...price("2500.00") } as Record<string, number>;
  const w = world({ prices: prices as ReturnType<typeof price> });
  const { client, order } = await signedUp(w, service);
  const started: Order[] = [];
  const told: Order[] = [];
  const deps: CallbackDeps = { book: w.book, pay: w.pay.port,
    supplier: w.supplier, now: w.now, owed: w.flow.owed,
    onPaid: async (o) => { started.push(o); },
    onHeld: async (o) => { told.push(o); } };
  const read = async () => (await w.book.order(client, order.id))!;
  const paid = async (session: string, amount: number, ev = session) => {
    const c = w.pay.call({ id: `evt-${ev}`, kind: "paid", session,
      client, period: order.id, amount, currency: "AED" });
    return handleCallback(deps, c.body, c.signature);
  };
  const page = async () => {
    const r = await w.flow.pay(client, order.id, URLS);
    if (!r.ok) throw new Error(r.message);
    return (await read()).session!;
  };
  const choose = (s: string) =>
    w.flow.choose(client, "standard", PERIOD, s);
  return { w, prices, client, id: order.id, started, told, deps, read,
    paid, page, choose };
}
