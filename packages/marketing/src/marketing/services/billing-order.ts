// A service order paid in advance (LEDGER 4dw, 4ea, 4eb): the estimate
// from an inquiry, the one payment in full through `marketingTake`, a
// new order as a second charge, and the check of revision feedback.
// Every free check runs before a card is touched. No money logic is
// here: sums and rules come from the engine.
import { marketingTalkHold } from "./talks";
import {
  MARKETING_REVISION_ROUNDS, MarketingServiceOrder,
  type MarketingServiceChange,
} from "@payroll/contract";
import {
  MARKETING_ROUTE_ITEM, marketingChangePrice,
  marketingPriceHeld, marketingInquiryGaps, marketingRevisionCheck,
  marketingServiceAmountOk, marketingServicePrice, marketingTermsGate,
} from "@payroll/engine/marketing";
import {
  marketingOk, type MarketingAnswer, type MarketingStoreOps,
} from "../ports";
import { marketingOpenJobIn } from "./job";
import { marketingDeliveryReadsPaid, marketingSealPaid }
  from "./paid-request";
import {
  marketingAuditNow, marketingDoor, marketingNow, marketingTellUser,
} from "./common";
import { marketingTake } from "./billing-charge";
import {
  marketingBillingRefuse, type MarketingBillingAnswer,
  type MarketingBillingEnv as Env,
} from "./billing-types";
import {
  MarketingOrderChangeIn, MarketingOrderEstimateIn, MarketingOrderMoveIn,
  MarketingOrderPayIn,
  MarketingOrderQuoteIn, MarketingOrderRevisionIn,
} from "./order-input";

type Order = MarketingServiceOrder;
type Held = { record: Order; version: number };
export type Who = { signer: import("@payroll/contract").MarketingSigner;
  now: string };
const COLLECTION = "service-order" as const;

async function who(e: Env, session: string, client: string,
  roles: Parameters<Env["ports"]["identity"]["require"]>[2]):
  Promise<MarketingBillingAnswer<Who>> {
  const r = await e.ports.identity.require(session, client, roles);
  if (!r.ok) return marketingBillingRefuse(r.code, r.message);
  const now = await marketingNow(e.ports);
  return now.ok ? marketingOk({ signer: r.signer, now: now.instant })
    : marketingBillingRefuse("no-clock", now.message);
}

async function load(e: Env, client: string, id: string):
  Promise<MarketingBillingAnswer<Held>> {
  const o = await e.ports.store.get(client, COLLECTION, id);
  return o.ok ? marketingOk({ record: o.record, version: o.version })
    : marketingBillingRefuse("no-estimate", "there is no estimate for it");
}

/** Makes the estimate of an inquiry and stores it; the price stays
 * what it was when first made. An inquiry too thin to count gets
 * questions, not a guess. */
/** Whether this live order's route has no price it may be told. */
const unset = (e: Env, route: string): boolean =>
  !e.dryOrders && marketingPriceHeld(MARKETING_ROUTE_ITEM[route] ?? "");
const NOT_SET = "price not set yet";
/** A stored order of a route no longer sold (5di): refused in the open,
 * before any price is read. */
const gone = (route: string) => Object.hasOwn(TITLE, route) ? null
  : marketingBillingRefuse("bad-input",
    `${route} is not a service of the agency.`);

export async function marketingOrderEstimate(e: Env, input: unknown):
  Promise<MarketingBillingAnswer<{ order: Order; already: boolean }>> {
  const d = marketingDoor(MarketingOrderEstimateIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const w = await who(e, i.session, i.client, ["client-owner", "operator"]);
  if (!w.ok) return w;
  if (unset(e, i.route)) return marketingBillingRefuse("no-price", NOT_SET);
  const held = await e.ports.store.get(i.client, COLLECTION, i.id);
  if (held.ok) return marketingOk({ order: held.record, already: true });
  const gaps = marketingInquiryGaps(i.route, i.scope);
  if (gaps.length > 0) {
    return marketingBillingRefuse("inquiry-thin",
      `the inquiry needs: ${gaps.join(", ")}`);
  }
  const day = await e.ports.clock.localDate();
  const rate = day.ok ? await e.ports.rates.rateOn(day.date) : null;
  if (!day.ok || !rate?.ok) {
    return marketingBillingRefuse("no-rate", "no rate today");
  }
  const price = marketingServicePrice({ ...i.sheet, route: i.route,
    rate: rate.rate, practice: e.dryOrders === true });
  if (!price.ok) return marketingBillingRefuse(price.code === "no-price"
    ? "no-price" : "bad-amount", price.message);
  const rec = MarketingServiceOrder.safeParse({ id: i.id,
    client: i.client, route: i.route, state: "estimated",
    inquiry: i.inquiry, openedAt: w.now,
    ...(price.priceFils === 0 ? { practice: true } : {}), estimate: {
      sheetDate: i.sheet.sheetDate, rateDate: day.date, price: price.price,
      roundsSold: MARKETING_REVISION_ROUNDS, lines: i.sheet.lines } });
  if (!rec.success) {
    return marketingBillingRefuse("bad-input", "the estimate is not whole");
  }
  const made = await e.ports.store.transaction(i.client, (tx) =>
    marketingCreateOrderIn(tx, rec.data, w));
  if (!made.ok) return marketingBillingRefuse("store-failed", made.message);
  return marketingOk({ order: made.order, already: false });
}

const TITLE: Record<Order["route"], string> = { website: "Website",
  logo: "Logo" };

/** The order and its job, in one transaction: both are kept or neither,
 * so a crash leaves no job without its order and a retry of the same
 * order finds it already made. A client from before folders has no
 * folder; its order is made with no job, as it always was. */
export async function marketingCreateOrderIn(tx: MarketingStoreOps,
  o: Order, w: Who):
  Promise<MarketingAnswer<{ order: Order }, string>> {
  const had = await tx.get(o.client, COLLECTION, o.id);
  if (had.ok) return marketingOk({ order: had.record });
  const folder = await tx.get(o.client, "client-file", o.client);
  let order = o;
  if (folder.ok) {
    const job = await marketingOpenJobIn(tx, () => w.now, { client: o.client,
      kind: o.route, title: TITLE[o.route], order: o.id,
      by: { kind: "client", id: w.signer.userId } });
    if (!job.ok) return job;
    order = { ...o, jobNumber: job.job.number, title: TITLE[o.route] };
  }
  const made = await tx.create(o.client, COLLECTION, order);
  return made.ok ? marketingOk({ order }) : made;
}

function judgeOrder(e: Env, o: Order, i: { expectedPrice: string;
  termsAccepted: boolean; termsHash: string }):
  MarketingBillingAnswer<{ terms: { version: string; wordingHash: string } }> {
  const out = gone(o.route);
  if (out) return out;
  if (unset(e, o.route)) return marketingBillingRefuse("no-price", NOT_SET);
  const held = e.serviceTerms?.();
  if (!held) return marketingBillingRefuse("no-terms",
    "the service terms are not set; the operator sets them");
  if (o.state === "closed" || !o.estimate) {
    return marketingBillingRefuse("order-not-open", "the order is closed");
  }
  if (!marketingServiceAmountOk({ charged: i.expectedPrice,
    due: o.estimate.price })) {
    return marketingBillingRefuse("estimate-changed",
      `the estimate is ${o.estimate.price}, not ${i.expectedPrice}`);
  }
  const gate = marketingTermsGate({ accepted: i.termsAccepted,
    shownHash: i.termsHash, heldHash: held.wordingHash });
  if (gate !== "ok") {
    return marketingBillingRefuse(gate === "terms-changed"
      ? "terms-changed" : "terms-not-accepted",
    "the terms are shown and accepted before payment");
  }
  return marketingOk({ terms: held });
}

/** The client owner pays the estimate in full, before any work.
 *
 * Which services use this: the one-off service sold by estimate (the
 * logo), whose order is a service order. The
 * website job is NOT on this path: its order is a sign-up order paid on
 * the checkout page, and its build gate reads that order from the
 * sign-up book (`marketingOrderFacts`, LEDGER 4lt). */
export async function marketingOrderPay(e: Env, input: unknown):
  Promise<MarketingBillingAnswer<{ charge: object; already: boolean }>> {
  const d = marketingDoor(MarketingOrderPayIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const w = await who(e, i.session, i.client, ["client-owner"]);
  if (!w.ok) return w;
  const held = await load(e, i.client, i.id);
  if (!held.ok) return held;
  const o = held.record;
  if (o.charge && !["estimated", "inquiry"].includes(o.state)) {
    const c = await e.ports.store.get(i.client, "charge", o.charge);
    if (c.ok && c.record.state === "succeeded") {
      return marketingOk({ charge: c.record, already: true });
    }
  }
  const v = judgeOrder(e, o, i);
  if (!v.ok) return v;
  const kept = await keepTerms(e, i.client, held, v.terms, w);
  if (!kept.ok) return kept;
  if (Number(o.estimate?.price) === 0) return payNothing(e, i.client, i.id);
  return marketingTake(e, { client: i.client, signer: w.signer,
    cardRef: i.cardRef, id: i.id,
    amount: (o.estimate as { price: string }).price,
    keyParts: [i.client, "service", i.id],
    part: { kind: "service", order: i.id,
      serviceAmount: (o.estimate as { price: string }).price },
    bind: (tx, chargeId, state) => bindOrder(tx, i.client, i.id, chargeId,
      state) }).then((r) => r.ok ? marketingOk({ charge: r.charge,
      already: r.already }) : r);
}

/** A practice order at 0 is paid at once: no provider is asked and no
 * charge or paid record is made, since no money moved (5ca). */
async function payNothing(e: Env, client: string, id: string):
  Promise<MarketingBillingAnswer<{ charge: object; already: boolean }>> {
  const held = await load(e, client, id);
  if (!held.ok) return held;
  if (held.record.paidAt) return marketingOk({ charge: {}, already: true });
  const now = await marketingNow(e.ports);
  if (!now.ok) return marketingBillingRefuse("no-clock", now.message);
  const next = MarketingServiceOrder.safeParse({ ...held.record,
    state: "paid", paidAt: now.instant });
  if (!next.success) return marketingBillingRefuse("bad-input", "order");
  const r = await e.ports.store.replace(client, COLLECTION, next.data,
    held.version);
  return r.ok ? marketingOk({ charge: {}, already: false })
    : marketingBillingRefuse("store-failed", r.message);
}

async function keepTerms(e: Env, client: string, held: Held,
  terms: { version: string; wordingHash: string }, w: Who):
  Promise<MarketingBillingAnswer<object>> {
  if (held.record.terms?.wordingHash === terms.wordingHash) {
    return marketingOk({});
  }
  const next = MarketingServiceOrder.safeParse({ ...held.record,
    terms: { ...terms, by: w.signer, at: w.now } });
  if (!next.success) return marketingBillingRefuse("bad-input", "terms");
  const r = await e.ports.store.replace(client, COLLECTION, next.data,
    held.version);
  return r.ok ? marketingOk({})
    : marketingBillingRefuse("store-failed", r.message);
}

/** Puts the charge on the order; in force only when it succeeded. */
async function bindOrder(tx: MarketingStoreOps, client: string,
  orderId: string, chargeId: string, state: string | undefined) {
  const cur = await tx.get(client, COLLECTION, orderId);
  if (!cur.ok) return cur;
  const c = await tx.get(client, "charge", chargeId);
  const o = cur.record;
  const change = c.ok && c.record.for.kind === "service"
    ? c.record.for.change : undefined;
  const at = c.ok ? c.record.chargedAt : o.openedAt;
  const next = change ? { ...o, changes: o.changes.map(
    (x) => x.id === change ? { ...x, charge: chargeId } : x) }
    : { ...o, charge: chargeId, ...(state === "succeeded"
      ? { state: "paid" as const, paidAt: at } : {}) };
  const ok = MarketingServiceOrder.safeParse(next);
  if (!ok.success) return { ok: false as const, code: "invalid-record",
    message: "the order does not fit its schema" };
  if (state === "succeeded" && !change) {
    const sealed = await marketingSealPaid(tx, ok.data, chargeId, at);
    if (!sealed.ok) return sealed;
  }
  return tx.replace(client, COLLECTION, ok.data, cur.version);
}

/** The charge of a service order that succeeded by a provider event:
 * the order is paid. Called inside the event's transaction. */
export const marketingOrderPaidByEvent = (tx: MarketingStoreOps,
  client: string, orderId: string, chargeId: string) =>
  bindOrder(tx, client, orderId, chargeId, "succeeded");

/** A new order is quoted by the operator at the owner's price
 * (4ea, 4ml): the price is given, never worked out from the sheet's
 * cost. A client owner cannot set it. */
export async function marketingOrderQuote(e: Env, input: unknown):
  Promise<MarketingBillingAnswer<{ change: MarketingServiceChange }>> {
  const d = marketingDoor(MarketingOrderQuoteIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const w = await who(e, i.session, i.client, ["operator"]);
  if (!w.ok) return w;
  const held = await load(e, i.client, i.order);
  if (!held.ok) return held;
  const had = held.record.changes.find((c) => c.id === i.id);
  if (had) return marketingOk({ change: had });
  const out = gone(held.record.route);
  if (out) return out;
  const day = await e.ports.clock.localDate();
  const rate = day.ok ? await e.ports.rates.rateOn(day.date) : null;
  if (!rate?.ok) return marketingBillingRefuse("no-rate", "no rate today");
  const p = marketingChangePrice({ priceFils: i.priceFils ?? 0,
    workMicros: i.workMicros, rate: rate.rate });
  if (!p.ok) return marketingBillingRefuse(p.code === "no-price"
    ? "no-price" : "bad-amount", p.message);
  const change = { id: i.id, reason: i.reason, price: p.price,
    requestedAt: w.now };
  const next = MarketingServiceOrder.safeParse({ ...held.record,
    changes: [...held.record.changes, change] });
  if (!next.success) {
    return marketingBillingRefuse("bad-input", "the change is not whole");
  }
  const r = await e.ports.store.replace(i.client, COLLECTION, next.data,
    held.version);
  return r.ok ? marketingOk({ change })
    : marketingBillingRefuse("store-failed", r.message);
}

/** The client owner pays a quoted new order: a second charge by the
 * same path. Work on it starts when it succeeds. */
export async function marketingOrderChange(e: Env, input: unknown):
  Promise<MarketingBillingAnswer<{ charge: object; already: boolean }>> {
  const d = marketingDoor(MarketingOrderChangeIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const w = await who(e, i.session, i.client, ["client-owner"]);
  if (!w.ok) return w;
  const held = await load(e, i.client, i.order);
  if (!held.ok) return held;
  const ch = held.record.changes.find((c) => c.id === i.id);
  if (!ch) return marketingBillingRefuse("no-change", "no such new order");
  if (!["paid", "working", "delivered"].includes(held.record.state)) {
    return marketingBillingRefuse("order-not-open",
      "the order itself is not yet paid");
  }
  if (!marketingServiceAmountOk({ charged: i.expectedPrice,
    due: ch.price })) {
    return marketingBillingRefuse("estimate-changed",
      `the new order is ${ch.price}, not ${i.expectedPrice}`);
  }
  return marketingTake(e, { client: i.client, signer: w.signer,
    cardRef: i.cardRef, id: i.id, amount: ch.price,
    keyParts: [i.client, "service-change", i.id],
    part: { kind: "service", order: i.order, serviceAmount: ch.price,
      change: i.id },
    bind: (tx, chargeId, state) => bindOrder(tx, i.client, i.order,
      chargeId, state) }).then((r) => r.ok ? marketingOk({
    charge: r.charge, already: r.already }) : r);
}

/** The account manager's check of revision feedback; a good round
 * starts and is counted. A vague point is sent back to be clear; a new
 * direction is for a new order. */
export async function marketingOrderRevision(e: Env, input: unknown):
  Promise<MarketingBillingAnswer<{ verdict: string; vague: string[];
    outside: string[] }>> {
  const d = marketingDoor(MarketingOrderRevisionIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const w = await who(e, i.session, i.client, ["client-owner", "operator"]);
  if (!w.ok) return w;
  const held = await load(e, i.client, i.order);
  if (!held.ok) return held;
  const o = held.record;
  const r = marketingRevisionCheck({ points: i.points,
    delivered: i.delivered,
    roundsLeft: o.state === "delivered" || o.state === "working"
      ? MARKETING_REVISION_ROUNDS - o.roundsUsed : 0 });
  if (r.verdict === "start") {
    const next = { ...o, roundsUsed: o.roundsUsed + 1,
      state: "working" as const };
    const wr = await e.ports.store.replace(i.client, COLLECTION, next,
      held.version);
    if (!wr.ok) return marketingBillingRefuse("store-failed", wr.message);
    await marketingAuditNow(e.ports, i.client,
      { kind: "signer", signer: w.signer }, "move", [i.order]);
  } else if (w.signer.role === "client-owner") {
    await marketingTellUser(e.ports, i.client, w.signer, "to-read",
      ["revision-" + r.verdict, i.order]);
  }
  return marketingOk({ verdict: r.verdict, vague: r.vague,
    outside: r.outside });
}

const NEXT: Record<string, string> = { paid: "working",
  working: "delivered", delivered: "closed" };

/** The operator moves a paid order along: paid, working, delivered,
 * closed. Nothing moves before the charge has succeeded; a stuck order
 * is never closed as undeliverable (4ea): there is no such state. */
export async function marketingOrderMove(e: Env, input: unknown):
  Promise<MarketingBillingAnswer<{ order: Order }>> {
  const d = marketingDoor(MarketingOrderMoveIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const w = await who(e, i.session, i.client, ["operator"]);
  if (!w.ok) return w;
  const held = await load(e, i.client, i.order);
  if (!held.ok) return held;
  if (NEXT[held.record.state] !== i.to) {
    return marketingBillingRefuse("order-not-open",
      `an order that is ${held.record.state} cannot go to ${i.to}`);
  }
  if (i.to === "delivered" || i.to === "closed") {
    const talks = await marketingTalkHold(e.ports.store, i.client,
      held.record.jobNumber);
    if (talks !== null) {
      return marketingBillingRefuse("order-not-open", talks);
    }
    const read = await marketingDeliveryReadsPaid(e.ports.store,
      held.record);
    if (!read.ok) return marketingBillingRefuse(read.code, read.message);
  }
  const next = MarketingServiceOrder.safeParse({ ...held.record,
    state: i.to });
  if (!next.success) return marketingBillingRefuse("bad-input", "state");
  const r = await e.ports.store.replace(i.client, COLLECTION, next.data,
    held.version);
  return r.ok ? marketingOk({ order: next.data })
    : marketingBillingRefuse("store-failed", r.message);
}
