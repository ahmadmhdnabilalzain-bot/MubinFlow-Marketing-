// Billing: the only code that charges a card. It never refunds or
// credits (LEDGER 4no). It holds no
// rule of its own: sums come from the engine, the card from the
// Payments port, and only the client owner's approval moves money in.
import type { MarketingSignupService } from "@payroll/contract";
import {
  MarketingPlanApproval, type MarketingOperatorSettings,
  type MarketingSigner,
} from "@payroll/contract";
import {
  marketingChargeCounts,
  marketingMoneyToFils, marketingPlanInForce,
} from "@payroll/engine/marketing";
import { marketingOk, type MarketingBillingCapability } from "../ports";
import {
  marketingAuditNow, marketingDoor, marketingKeyedId, marketingNow,
  marketingRefuseInternal, marketingSafely,
} from "./common";
import {
  marketingSettlePending, marketingTake, type MarketingTake,
} from "./billing-charge";
import {
  marketingPlanRecord, marketingPlanTake, marketingTopUpTake,
} from "./billing-take";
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
  MarketingClientIn, MarketingPlanIn, MarketingPlanStateIn,
  MarketingTopUpIn, MarketingWithdrawIn,
} from "./input";
import { marketingListMissing } from "./list-missing";

import { marketingPriceTopUp } from "./billing-price";

export * from "./billing-types";

type Who = { signer: MarketingSigner; now: string };
type Env = MarketingBillingEnv;
type PlanIn = ReturnType<typeof MarketingPlanIn.parse>;
type TopIn = ReturnType<typeof MarketingTopUpIn.parse>;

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
    /** At a plan approval: one charge of the content budget, in full. */
    approvePlan: guard((i) => approvePlan(env, i)),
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
    /** Whether a period's plan is in force: approved and paid. */
    planInForce: guard((i) => planInForce(env, i)),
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

async function planInForce(e: Env, input: unknown):
  Promise<MarketingBillingAnswer<{ inForce: boolean;
    approval?: string }>> {
  const d = marketingDoor(MarketingPlanStateIn, input);
  if (!d.ok) return d;
  const { client, period } = d.value;
  const plans = await e.ports.store.list(client, "plan-approval",
    (p) => p.period === period);
  const charges = await e.ports.store.list(client, "charge");
  if (!plans.ok || !charges.ok) {
    return marketingBillingRefuse("store-failed", "cannot read");
  }
  const state = new Map(charges.records.map((c) =>
    [c.record.id, c.record.state]));
  const hit = plans.records.find((p) => marketingPlanInForce({
    approved: true, nothingToCharge: !p.record.charge,
    chargeState: p.record.charge ? state.get(p.record.charge) : undefined }));
  return marketingOk({ inForce: !!hit,
    ...(hit ? { approval: hit.record.id } : {}) });
}

/** No money is taken while the list of a service is short (5dp). */
async function owes(e: Env, client: string,
  services: MarketingSignupService[]) {
  const missing: string[] = [];
  for (const s of services) {
    missing.push(...await marketingListMissing(e.ports.store, client, s));
  }
  return missing.length ? marketingBillingRefuse("list-not-complete",
    "Before you pay, come back with: "
    + `${[...new Set(missing)].join("; ")}.`) : null;
}

async function approvePlan(e: Env, input: unknown):
  Promise<MarketingBillingAnswer<{ charge?: object; already?: boolean;
    charged: boolean }>> {
  const d = marketingDoor(MarketingPlanIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const who = await owner(e, i.session, i.client);
  if (!who.ok) return who;
  const r = await planFor(e, i, who);
  if (!r.ok && r.code === "talk-open") {
    const b = await e.ports.store.get(i.client, "period-budget", i.period);
    const kept = b.ok ? await marketingKeepYes(e, i, who,
      b.record.budgets.contentCreating, { budgets: b.record.budgets,
        documents: i.documents,
        standingReleases: i.standingReleases }) : null;
    if (kept && !kept.ok) return kept;
  }
  return r;
}

/** The plan's road once who approves is known: at the approval, and
 * again for a yes that was kept. */
async function planFor(e: Env, i: Omit<PlanIn, "session">, who: Who,
  still?: MarketingTake["still"]):
  Promise<MarketingBillingAnswer<{ charge?: object; already?: boolean;
    charged: boolean }>> {
  const budget = await e.ports.store.get(i.client, "period-budget",
    i.period);
  if (!budget.ok) {
    return marketingBillingRefuse("no-budget", "no budget for the period");
  }
  const amount = budget.record.budgets.contentCreating;
  const held = await approved(e, i);
  if (held) return held;
  const boost = budget.record.budgets.boostingAndOthers;
  const owed = await owes(e, i.client, marketingMoneyToFils(boost) === 0
    ? ["organic-social"] : ["organic-social", "paid-social"]);
  if (owed) return owed;
  if (marketingMoneyToFils(amount) === 0) {
    return boostOnly(e, i, who, budget.record.budgets);
  }
  if (!MarketingPlanApproval.safeParse(marketingPlanRecord(i, who,
    budget.record.budgets, i.id)).success) {
    return marketingBillingRefuse("bad-input", "the approval is not whole");
  }
  const r = await marketingTake(e, { ...marketingPlanTake(i, who,
    budget.record.budgets, amount), still });
  return r.ok ? marketingOk({ ...r, charged: true }) : r;
}

/** A plan with nothing to charge: the client's consent to its documents
 * and standing releases is stored, with no charge, and is in force. One
 * approval for the period. */
async function boostOnly(e: Env, i: Omit<PlanIn, "session">, w: Who,
  budgets: { contentCreating: string; boostingAndOthers: string }):
  Promise<MarketingBillingAnswer<{ already?: boolean; charged: boolean }>> {
  const rec = MarketingPlanApproval.safeParse({ id: i.id,
    client: i.client, period: i.period, approvedBy: w.signer,
    approvedAt: w.now, budgets, documents: i.documents,
    standingReleases: i.standingReleases });
  if (!rec.success) {
    return marketingBillingRefuse("bad-input", "the approval is not whole");
  }
  const tx = await e.ports.store.transaction(i.client, async (s) => {
    const l = await s.list(i.client, "plan-approval",
      (p) => p.period === i.period && p.id !== i.id);
    if (l.ok && l.records.length > 0) {
      return marketingBillingRefuse("period-already-charged",
        "this period already has an approved plan");
    }
    const made = await s.create(i.client, "plan-approval", rec.data);
    return made.ok || made.code === "exists" ? marketingOk() : made;
  });
  if (!tx.ok) {
    return marketingBillingRefuse(tx.code === "period-already-charged"
      ? tx.code : "store-failed", tx.message);
  }
  await marketingAuditNow(e.ports, i.client,
    { kind: "signer", signer: w.signer }, "charge", [i.id]);
  return marketingOk({ charged: false });
}

/** The earlier answer for an approval already stored and paid. */
async function approved(e: Env, i: { client: string; id: string }):
  Promise<MarketingBillingAnswer<{ charge?: object; already?: boolean;
    charged: boolean }> | null> {
  const mine = await e.ports.store.get(i.client, "plan-approval", i.id);
  if (!mine.ok) return null;
  if (!mine.record.charge) {
    return marketingOk({ already: true, charged: false });
  }
  const c = await e.ports.store.get(i.client, "charge", mine.record.charge);
  return c.ok && marketingChargeCounts(c.record.state)
    ? marketingOk({ charge: c.record, already: true, charged: true }) : null;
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
  cardRef: string }, w: Who,
price: (stored: Stored) => unknown, still?: MarketingTake["still"]) {
  const stored = await e.ports.store.get(i.client, "top-up", i.id);
  if (stored.ok && stored.record.charge) {
    const held = await e.ports.store.get(i.client, "charge",
      stored.record.charge);
    if (held.ok && marketingChargeCounts(held.record.state)) {
      return marketingOk({ charge: held.record, already: true });
    }
  }
  const owed = await owes(e, i.client, ["organic-social"]);
  if (owed) return owed;
  const rec = await price(stored) as PriceOf;
  if (!rec.ok) return rec;
  return marketingTake(e, { ...marketingTopUpTake(i, w,
    rec.record.amount), still });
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
  const of = (h: MarketingHeldPayment) => {
    const w = { signer: h.signer, now: h.at };
    const i = { client: h.client, id: h.id, period: h.period,
      cardRef: h.cardRef };
    return h.plan ? marketingPlanTake({ ...i,
      documents: h.plan.documents,
      standingReleases: h.plan.standingReleases }, w, h.plan.budgets,
    h.amount) : marketingTopUpTake(i, w, h.amount);
  };
  return marketingPayHeld(e, d.value.client, {
    settle: (h) => marketingSettlePending(e, of(h)),
    // the same two roads: the list is asked again before the card is
    take: (h, still) => {
      const w = { signer: h.signer, now: h.at };
      const i = { client: h.client, id: h.id, period: h.period,
        cardRef: h.cardRef };
      return h.plan ? planFor(e, { ...i, documents: h.plan.documents,
        standingReleases: h.plan.standingReleases }, w, still)
        : topUpFor(e, i, w, (stored) => stored, still);
    },
    onPaid });
}

/** Billing. */
export type MarketingBilling = ReturnType<typeof marketingBilling>;
