// A change beyond the one free revision, or that is not a revision at
// all (LEDGER 4ea): it is quoted as a change order, paid, and only then
// does a round open. How a change order is priced is an OPEN owner
// decision (LEDGER 4ml): the caller gives the price in fils, and no
// multiplier is applied here. The payment is the client's own sign-up order,
// paid at the quoted price. Nothing opens a round on an unpaid one.
import {
  marketingChangeOrderKey, type MarketingJobBy, type MarketingJobChangeOrder,
} from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "../ports/common";
import type { MarketingJobEnv } from "./job";
import { marketingLogIn } from "./job";
import { marketingAdjustmentAsked } from "./job-delivery";

type A<T extends object = object> = Promise<MarketingAnswer<T, string>>;
type K = { client: string; job: string; n: number };

/** The one order that pays change order `n` of a job: its id says so,
 * since an order record carries no reference of its own. */
export const marketingChangeOrderOrderId = (job: string, n: number) =>
  `change-${job.toLowerCase()}-${n}`;

/** Opens a change order for a request: waiting for its quote. */
export function marketingChangeOrderOpen(env: MarketingJobEnv,
  by: MarketingJobBy, o: { client: string; job: string; request: string;
    reason: MarketingJobChangeOrder["reason"] }): A<{ n: number }> {
  return env.store.transaction(o.client, async (tx) => {
    const all = await tx.list(o.client, "job-change-order",
      (x) => x.jobNumber === o.job);
    if (!all.ok) return all;
    const n = all.records.length + 1;
    const rec: MarketingJobChangeOrder = { client: o.client,
      jobNumber: o.job, n, request: o.request, reason: o.reason,
      state: "awaiting-quote", askedAt: env.now() };
    const put = await tx.create(o.client, "job-change-order", rec);
    if (!put.ok) return put;
    const ev = await marketingLogIn(tx, env.now, { client: o.client,
      job: o.job, by, kind: "adjustment", ref: `change order ${n}`,
      what: `Change order ${n} opened (${o.reason}): ${o.request}`
        .slice(0, 300) });
    return ev.ok ? marketingOk({ n }) : ev;
  });
}

async function edit(env: MarketingJobEnv, k: K, by: MarketingJobBy,
  from: MarketingJobChangeOrder["state"],
  change: (r: MarketingJobChangeOrder, tx: Parameters<
    Parameters<MarketingJobEnv["store"]["transaction"]>[1]>[0]) =>
  Promise<Partial<MarketingJobChangeOrder> | string>, what: string): A {
  return env.store.transaction(k.client, async (tx) => {
    const key = marketingChangeOrderKey({ jobNumber: k.job, n: k.n });
    const got = await tx.get(k.client, "job-change-order", key);
    if (!got.ok) return marketingRefuse("no-change-order",
      "no such change order");
    if (got.record.state !== from) return marketingRefuse("wrong-state",
      `the change order is ${got.record.state}, not ${from}`);
    const c = await change(got.record, tx);
    if (typeof c === "string") return marketingRefuse("refused", c);
    const put = await tx.replace(k.client, "job-change-order",
      { ...got.record, ...c }, got.version);
    if (!put.ok) return put;
    const ev = await marketingLogIn(tx, env.now, { client: k.client,
      job: k.job, by, kind: "adjustment", ref: `change order ${k.n}`,
      what: `Change order ${k.n}: ${what}` });
    return ev.ok ? marketingOk() : ev;
  }) as A;
}

/** The owner sets this change order's price (LEDGER 4mm). Only a
 * person does, only while the change order waits for its quote, and
 * the price is a whole number of fils above zero. The quote reads it. */
export function marketingChangeOrderSetPrice(env: MarketingJobEnv, k: K,
  by: MarketingJobBy, priceFils: number): A<{ priceFils: number }> {
  if (by.kind !== "person") return Promise.resolve(marketingRefuse(
    "not-the-owner", "only the owner sets a change order's price"));
  if (!Number.isSafeInteger(priceFils) || priceFils < 1) {
    return Promise.resolve(marketingRefuse("no-price",
      "a price is a whole number of fils above zero"));
  }
  return edit(env, k, by, "awaiting-quote", async () => ({
    ownerPriceFils: priceFils, priceSetBy: by.id,
    priceSetAt: env.now() }), `price set to ${priceFils} fils`)
    .then((r) => r.ok ? marketingOk({ priceFils }) : r);
}

/** Records the quote. The price in fils comes from the caller, with
 * no default and no formula: it is an open owner decision (LEDGER
 * 4ml). A missing, zero or fractional price is refused. */
export function marketingChangeOrderQuote(env: MarketingJobEnv, k: K,
  by: MarketingJobBy, priceFils: number): A<{ priceFils: number }> {
  if (!Number.isSafeInteger(priceFils) || priceFils < 1) {
    return Promise.resolve(marketingRefuse("no-price",
      "a change order is quoted at a whole number of fils above zero"));
  }
  return edit(env, k, by, "awaiting-quote", async () => ({
    state: "quoted" as const, priceFils, quotedAt: env.now() }),
  `quoted ${priceFils} fils`)
    .then((r) => r.ok ? marketingOk({ priceFils }) : r);
}

/** The client's payment: the sign-up order is paid, at the quoted
 * price, and no other change order took it. */
export function marketingChangeOrderPaid(env: MarketingJobEnv, k: K,
  by: MarketingJobBy, orderId: string): A {
  return edit(env, k, by, "quoted", async (r, tx) => {
    if (orderId !== marketingChangeOrderOrderId(k.job, k.n)) {
      return "that order does not name this change order";
    }
    const jobs = await tx.list(k.client, "job");
    if (!jobs.ok) return "the jobs could not be read";
    if (jobs.records.some((j) => j.record.order === orderId)) {
      return "that order is the payment of a job";
    }
    const o = await tx.get(k.client, "signup-order", orderId);
    if (!o.ok) return "that order could not be read";
    if (o.record.state !== "paid") return "that order is not paid";
    if (o.record.netFils !== r.priceFils) {
      return "the order is not at the quoted price";
    }
    if (!r.quotedAt || o.record.createdAt < r.quotedAt) {
      return "the order was made before the quote";
    }
    const all = await tx.list(k.client, "job-change-order",
      (x) => x.order === orderId);
    if (!all.ok) return "the change orders could not be read";
    if (all.records.length > 0) return "that order paid another";
    return { state: "paid" as const, order: orderId, paidAt: env.now() };
  }, `paid by order ${orderId}`);
}

/** The paid change order opens its round and the make step. Only a
 * paid one does; it is then used. */
export async function marketingChangeOrderRound(env: MarketingJobEnv,
  k: K, by: MarketingJobBy): A<{ round: number }> {
  const key = marketingChangeOrderKey({ jobNumber: k.job, n: k.n });
  const got = await env.store.get(k.client, "job-change-order", key);
  if (!got.ok) return marketingRefuse("no-change-order",
    "no such change order");
  if (got.record.state !== "paid") return marketingRefuse("unpaid",
    "the change order is not paid: no round opens");
  const r = await marketingAdjustmentAsked(env, k.client, k.job, by,
    got.record.request, undefined, `change-order-${k.n}`);
  if (!r.ok) return r;
  const used = await edit(env, k, by, "paid", async () => ({
    state: "used" as const, round: r.round }), `opened round ${r.round}`);
  return used.ok ? marketingOk({ round: r.round }) : used;
}
