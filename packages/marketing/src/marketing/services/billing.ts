// Billing: the only code that charges a card. It never refunds or
// credits (LEDGER 4no). It holds no
// rule of its own: sums come from the engine, the card from the
// Payments port, and only the client owner moves money in.
import type { MarketingSignupService } from "@payroll/contract";
import {
  type MarketingOperatorSettings,
  type MarketingSigner,
} from "@payroll/contract";
import {
  marketingChargeCounts, marketingMoneyToFils,
} from "@payroll/engine/marketing";
import { marketingOk, type MarketingBillingCapability } from "../ports";
import {
  marketingDoor, marketingNow,
  marketingRefuseInternal, marketingSafely,
} from "./common";
import {
  marketingSettlePending, marketingTake, type MarketingTake,
} from "./billing-charge";
import {
  marketingKeepYes, marketingPayHeld, marketingWithdrawYes,
  type MarketingHeldPayment, type MarketingOnPaid,
} from "./billing-held";
import { marketingHandleEvent } from "./billing-events";
import { marketingRenewalNotice } from "./billing-renewal";
import {
  marketingBillingRefuse, type MarketingBillingAnswer,
  type MarketingBillingEnv, type MarketingBillingPorts,
} from "./billing-types";
import {
  MarketingClientIn, MarketingTopUpIn, MarketingWithdrawIn,
} from "./input";
import { marketingListMissing } from "./list-missing";
import { marketingPaidOrders } from "./paid-order";
import { marketingPriceTopUp } from "./billing-price";

export * from "./billing-types";

type Who = { signer: MarketingSigner; now: string };
type Env = MarketingBillingEnv;

/** Makes billing; only this factory takes the billing capability. */
export function marketingBilling(
  ports: MarketingBillingPorts, cap: MarketingBillingCapability,
  settings: () => Promise<MarketingOperatorSettings>,
  options: { claimMinutes?: number; dryOrders?: boolean } = {},
) {
  const env: Env = { ports, cap, settings,
    claimMinutes: options.claimMinutes, dryOrders: options.dryOrders };
  const guard = <R extends { ok: boolean }>(f: (i: unknown) => Promise<R>) =>
    (i: unknown) => marketingSafely(() => f(i), marketingRefuseInternal);
  return {
    /** A top-up: priced by the engine, charged the same way. */
    topUp: guard((i) => topUp(env, i)),
    /** A signed event from the provider, applied once. */
    event: guard((i) => marketingHandleEvent(env, i)),
    /** Tells the client the next plan awaits approval. */
    renewal: guard((i) => marketingRenewalNotice(env, i)),
    /** The client takes back a yes whose money is not yet taken. */
    withdraw: guard((i) => withdraw(env, i)),
    /** Takes the payments a talk held, once it lets them go. */
    payHeld: (i: unknown, onPaid?: MarketingOnPaid) => marketingSafely(
      () => payHeld(env, i, onPaid), marketingRefuseInternal),
  };
}

async function owner(e: Env, session: string, client: string):
  Promise<MarketingBillingAnswer<Who>> {
  const r = await e.ports.identity.require(session, client,
    ["client-owner"]);
  if (!r.ok) return marketingBillingRefuse(r.code, r.message);
  const now = await marketingNow(e.ports);
  return now.ok ? marketingOk({ signer: r.signer, now: now.instant })
    : marketingBillingRefuse("no-clock", now.message);
}

/** No money is taken while the list of a service is short (5dp). */
async function owes(e: Env, client: string,
  services: MarketingSignupService[], period: string | undefined) {
  const missing: string[] = [];
  for (const service of services) {
    // new money on an order that runs: its own chat never blocks it
    const runs = await marketingPaidOrders(e.ports.store, client,
      { service, ...(period ? { period } : {}) });
    if (runs === null) return marketingBillingRefuse("store-failed",
      "the orders could not be read");
    if (runs.length === 0) missing.push(...await marketingListMissing(
      e.ports.store, client, service));
  }
  return missing.length ? marketingBillingRefuse("list-not-complete",
    "Before you pay, come back with: "
    + `${[...new Set(missing)].join("; ")}.`) : null;
}

async function topUp(e: Env, input: unknown) {
  const d = marketingDoor(MarketingTopUpIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const w = await owner(e, i.session, i.client);
  if (!w.ok) return w;
  const r = await topUpFor(e, i, w, (stored) => stored.ok ? stored
    : marketingPriceTopUp(e, i, w));
  if (!r.ok && r.code === "talk-open") {
    const up = await e.ports.store.get(i.client, "top-up", i.id);
    const kept = up.ok
      ? await marketingKeepYes(e, i, w, up.record.amount) : null;
    if (kept && !kept.ok) return kept;
  }
  return r;
}

type Stored = Awaited<ReturnType<Env["ports"]["store"]["get"]>>;

/** The top-up's road, at the request and for a yes that was kept. */
async function topUpFor(e: Env, i: { client: string; id: string;
  cardRef: string; period?: string }, w: Who,
price: (stored: Stored) => unknown, still?: MarketingTake["still"]) {
  const stored = await e.ports.store.get(i.client, "top-up", i.id);
  if (stored.ok && stored.record.charge) {
    const held = await e.ports.store.get(i.client, "charge",
      stored.record.charge);
    if (held.ok && marketingChargeCounts(held.record.state)) {
      return marketingOk({ charge: held.record, already: true });
    }
  }
  const owed = await owes(e, i.client, ["organic-social"],
    stored.ok ? stored.record.period : i.period);
  if (owed) return owed;
  const rec = await price(stored) as PriceOf;
  if (!rec.ok) return rec;
  return marketingTake(e, { ...topUpTake(i, w, rec.record.amount), still });
}

/** What a top-up hands to `marketingTake`: the amount, the key of the
 * claim and what goes in force with the charge. */
function topUpTake(i: { client: string; id: string; cardRef: string },
  w: Who, amount: string): MarketingTake {
  return { client: i.client, signer: w.signer,
    cardRef: i.cardRef, id: i.id, amount,
    keyParts: [i.client, "top-up", i.id],
    part: { kind: "top-up", topUp: i.id, topUpAmount: amount },
    bind: async (tx, chargeId) => {
      const cur = await tx.get(i.client, "top-up", i.id);
      if (!cur.ok) return cur;
      return tx.replace(i.client, "top-up",
        { ...cur.record, charge: chargeId }, cur.version);
    } };
}

type Priced = Awaited<ReturnType<typeof marketingPriceTopUp>>;
type PriceOf = Extract<Priced, { ok: false }>
  | { ok: true; record: { amount: string } };

async function withdraw(e: Env, input: unknown) {
  const d = marketingDoor(MarketingWithdrawIn, input);
  if (!d.ok) return d;
  const who = await owner(e, d.value.session, d.value.client);
  if (!who.ok) return who;
  return marketingWithdrawYes(e, d.value.client, d.value.id);
}

async function payHeld(e: Env, input: unknown,
  onPaid?: MarketingOnPaid) {
  const d = marketingDoor(MarketingClientIn, input);
  if (!d.ok) return d;
  const of = (h: MarketingHeldPayment) => ({
    w: { signer: h.signer, now: h.at },
    i: { client: h.client, id: h.id, cardRef: h.cardRef } });
  return marketingPayHeld(e, d.value.client, {
    settle: (h) => {
      const { i, w } = of(h);
      return marketingSettlePending(e, topUpTake(i, w, h.amount));
    },
    // the same road: the list is asked again before the card is
    take: (h, still) => {
      const { i, w } = of(h);
      return topUpFor(e, i, w, (stored) => stored, still);
    },
    onPaid });
}

/** Billing. */
export type MarketingBilling = ReturnType<typeof marketingBilling>;
