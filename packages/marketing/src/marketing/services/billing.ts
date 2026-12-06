// Billing: the only code that charges or refunds a card. It holds no
// rule of its own: sums come from the engine, the card from the
// Payments port, and only the client owner's approval moves money in.
import {
  MarketingPlanApproval, MarketingTopUp, type MarketingOperatorSettings,
  type MarketingSigner,
} from "@payroll/contract";
import { marketingTopUpPrice } from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import type { MarketingBillingCapability } from "../ports";
import { marketingKeyedId, marketingNow } from "./common";
import { marketingTake } from "./billing-charge";
import { marketingHandleEvent } from "./billing-events";
import { marketingRefundCharge } from "./billing-refund";
import { marketingRenewalNotice } from "./billing-renewal";
import {
  marketingBillingRefuse, type MarketingBillingAnswer,
  type MarketingBillingEnv, type MarketingBillingPorts,
} from "./billing-types";

export * from "./billing-types";

/** A plan approval by the client owner. */
export type MarketingPlanInput = {
  session: string; client: string; id: string; period: string;
  cardRef: string;
  documents: { artifact: string; version: number }[];
  standingReleases: string[];
};

/** A top-up the client owner asks for. */
export type MarketingTopUpInput = {
  session: string; client: string; id: string; period: string;
  cardRef: string; reason: string;
  pieces: { id: string; estimate: number }[];
};

type Who = { signer: MarketingSigner; now: string };

/** Makes billing; only this factory takes the billing capability. */
export function marketingBilling(
  ports: MarketingBillingPorts, cap: MarketingBillingCapability,
  settings: () => Promise<MarketingOperatorSettings>,
) {
  const env = { ports, cap, settings };
  const owner = async (session: string, client: string):
    Promise<MarketingBillingAnswer<Who>> => {
    const r = await ports.identity.require(session, client,
      ["client-owner"]);
    if (!r.ok) return marketingBillingRefuse(r.code, r.message);
    const now = await marketingNow(ports);
    return now.ok ? marketingOk({ signer: r.signer, now: now.instant })
      : marketingBillingRefuse("no-clock", now.message);
  };
  return {
    /** At a plan approval: one charge of the content budget, in full. */
    async approvePlan(i: MarketingPlanInput) {
      const who = await owner(i.session, i.client);
      if (!who.ok) return who;
      const held = await ports.store.get(i.client, "plan-approval", i.id);
      const old = held.ok ? await ports.store.get(i.client, "charge",
        held.record.charge) : null;
      if (held.ok && old?.ok) {
        return marketingOk({ charge: old.record, already: true });
      }
      return plan(env, i, who);
    },
    /** A top-up: priced by the engine, charged the same way. */
    async topUp(i: MarketingTopUpInput) {
      const who = await owner(i.session, i.client);
      return who.ok ? topUp(env, i, who) : who;
    },
    /** A refund by the operator, never above the charge. */
    refund: (i: Parameters<typeof marketingRefundCharge>[1]) =>
      marketingRefundCharge(env, i),
    /** A signed event from the provider, applied once. */
    event: (i: { payload: string; signature: string }) =>
      marketingHandleEvent(env, i),
    /** Tells the client the next plan awaits approval. */
    renewal: (i: Parameters<typeof marketingRenewalNotice>[1]) =>
      marketingRenewalNotice(env, i),
  };
}

type Env = MarketingBillingEnv;

async function plan(e: Env, i: MarketingPlanInput, w: Who) {
  const budget = await e.ports.store.get(i.client, "period-budget", i.period);
  if (!budget.ok) {
    return marketingBillingRefuse("no-budget", "no budget for the period");
  }
  const amount = budget.record.budgets.contentCreating;
  const multiplier = String((await e.settings()).multiplier);
  const record = (charge: string) => ({ id: i.id, client: i.client,
    period: i.period, approvedBy: w.signer, approvedAt: w.now,
    budgets: budget.record.budgets, multiplier,
    documents: i.documents, standingReleases: i.standingReleases, charge });
  const chargeId = marketingKeyedId(i.client, "charge", i.id);
  const ok = MarketingPlanApproval.safeParse(record(chargeId));
  if (!ok.success) {
    return marketingBillingRefuse("bad-input", "the approval is not whole");
  }
  return marketingTake(e, { client: i.client, signer: w.signer,
    cardRef: i.cardRef, id: i.id, collection: "plan-approval", amount,
    part: { kind: "plan", planApproval: i.id,
      contentCreatingBudget: amount }, record });
}

async function topUp(e: Env, i: MarketingTopUpInput, w: Who) {
  const day = await e.ports.clock.localDate();
  const rate = day.ok ? await e.ports.rates.rateOn(day.date) : null;
  if (!rate?.ok) return marketingBillingRefuse("no-rate", "no rate today");
  const price = marketingTopUpPrice({ pieces: i.pieces, rate: rate.rate,
    multiplier: (await e.settings()).multiplier });
  if (!price.ok || price.priceFils === 0) {
    return marketingBillingRefuse("bad-amount", "nothing to charge");
  }
  const record = (charge: string) => ({ id: i.id, client: i.client,
    period: i.period, amount: price.price, requestedBy: w.signer,
    reason: i.reason, charge, requestedAt: w.now });
  const ok = MarketingTopUp.safeParse(record(marketingKeyedId(i.client,
    "charge", i.id)));
  if (!ok.success) {
    return marketingBillingRefuse("bad-input", "the top-up is not whole");
  }
  return marketingTake(e, { client: i.client, signer: w.signer,
    cardRef: i.cardRef, id: i.id, collection: "top-up",
    amount: price.price, part: { kind: "top-up", topUp: i.id,
      topUpAmount: price.price }, record });
}

/** Billing. */
export type MarketingBilling = ReturnType<typeof marketingBilling>;
