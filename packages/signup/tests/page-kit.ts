// The sign-up flow over a world with a list door, the runner's `onPaid`
// and the Account Manager's telling: one client, its pages and payments.
import { MARKETING_SIGNUP_SERVICES } from "@payroll/contract";
import {
  createFlow, handleCallback, priceKeyOf, storeListMissing, storeTiers,
} from "../src";
import { PERIOD, signedUp, supplier, world } from "./kit";
import { giveList } from "./list-kit";

export const URLS = { success: "https://x.test/ok",
  cancel: "https://x.test/no" };
export const A = "search-optimisation", B = "website";
export const PRICES = Object.fromEntries([...MARKETING_SIGNUP_SERVICES,
  ...([1, 2] as const).map((n) => priceKeyOf({ service: "organic-social",
    package: n })!)].map((s) => [s, 100_000]));

export async function setup() {
  const w = world();
  const { client } = await signedUp(w);
  const started: string[] = [], told: string[] = [];
  const stuck = { expire: false };
  const pay = { ...w.pay.port, expire: async (s: string) => stuck.expire
    ? { ok: false as const, code: "timeout" as const, message: "no" }
    : w.pay.port.expire!(s) };
  const onPaid = async (o: { service?: string | undefined }) => {
    started.push(String(o.service)); };
  const deps = { book: w.book, pay, supplier, now: w.now, onPaid,
    listMissing: storeListMissing(w.host.ports.store),
    owed: async (_: unknown, why: string) => { told.push(why); } };
  const flow = createFlow({ ...deps, proof: w.proof.port, texts: w.texts,
    tiers: storeTiers(w.host.ports.store, w.now),
    studyFee: async () => null, prices: PRICES });
  const order = async (id: string) => (await w.book.order(client, id))!;
  const pick = async (service: string) => flow.choose(client, "standard",
    { start: "2027-03-01", days: PERIOD.days }, service);
  const chosen = async (service: string) => {
    const o = await pick(service);
    if (!o.ok) throw new Error(o.message);
    return o.order.id;
  };
  const give = (id: string, s: string, without: string[] = []) =>
    giveList(w.host.ports.store, client, id, s, without);
  const page = async (id: string) => {
    const r = await flow.pay(client, id, URLS);
    if (!r.ok) throw new Error(r.message);
    return (await order(id)).session!;
  };
  /** The provider's signed word that this page was paid. */
  const paid = async (id: string, session: string, ev = `e-${session}`) => {
    const o = await order(id);
    const c = w.pay.call({ id: ev, kind: "paid", session, client,
      period: o.id, amount: o.grossFils - o.creditFils, currency: "AED" });
    const r = await handleCallback(deps, c.body, c.signature);
    if (!r.ok) throw new Error(r.code);
    return order(id);
  };
  return { w, client, flow, deps, started, told, stuck, order, pick,
    chosen, give, page, paid };
}

/** A search order, its list whole and its page made. */
export async function withPage() {
  const d = await setup();
  const id = await d.chosen(A);
  await d.give(id, A);
  return { d, id, session: await d.page(id) };
}
