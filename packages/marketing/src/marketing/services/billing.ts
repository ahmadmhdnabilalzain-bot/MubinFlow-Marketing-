// Billing: the only code that charges a card. It never refunds or
// credits (LEDGER 4no). It holds no
// rule of its own: sums come from the engine, the card from the
// Payments port, and only the client owner moves money in.
import type { MarketingSignupService } from "@payroll/contract";
import {
  MarketingTopUp, type MarketingOperatorSettings,
  type MarketingSigner,
} from "@payroll/contract";
import {
  marketingChargeCounts, marketingFilsToMoney, marketingFixedPriceFils,
  marketingPriceHeld,
  marketingMoneyToFils, marketingPlanInForce,
} from "@payroll/engine/marketing";
import { marketingOk, type MarketingBillingCapability } from "../ports";
import {
  marketingDoor, marketingKeyedId, marketingNow,
  marketingRefuseInternal, marketingSafely,
} from "./common";
import { marketingTake } from "./billing-charge";
import { marketingHandleEvent } from "./billing-events";
import { marketingRenewalNotice } from "./billing-renewal";
import {
  marketingBillingRefuse, type MarketingBillingAnswer,
  type MarketingBillingEnv, type MarketingBillingPorts,
} from "./billing-types";
import {
  MarketingPlanStateIn, MarketingTopUpIn,
} from "./input";
import { marketingListMissing } from "./list-missing";

export * from "./billing-types";

type Who = { signer: MarketingSigner; now: string };
type Env = MarketingBillingEnv;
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
    /** A top-up: priced by the engine, charged the same way. */
    topUp: guard((i) => topUp(env, i)),
    /** A signed event from the provider, applied once. */
    event: guard((i) => marketingHandleEvent(env, i)),
    /** Tells the client the next plan awaits approval. */
    renewal: guard((i) => marketingRenewalNotice(env, i)),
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

async function topUp(e: Env, input: unknown) {
  const d = marketingDoor(MarketingTopUpIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const w = await owner(e, i.session, i.client);
  if (!w.ok) return w;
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
  const rec = stored.ok ? stored : await ask(e, i, w);
  if (!rec.ok) return rec;
  return charge(e, i, w, rec.record.amount);
}

/** Prices a new top-up from the owner's fixed table and stores it
 * unpaid, so the price stays what it was when first asked. An item not
 * in the table is no service and is refused. */
async function ask(e: Env, i: TopIn, w: Who) {
  let fils = 0;
  for (const p of i.pieces) {
    if (!e.dryOrders && marketingPriceHeld(p.item)) {
      return marketingBillingRefuse("no-price", "price not set yet");
    }
    const one = marketingFixedPriceFils(p.item);
    if (!one.ok) return marketingBillingRefuse(one.code === "no-price"
      ? "no-price" : "bad-input", one.message);
    fils += one.fils;
  }
  const price = marketingFilsToMoney(fils);
  if (price === null || fils === 0) {
    return marketingBillingRefuse("bad-amount", "nothing to charge");
  }
  const rec = MarketingTopUp.safeParse({ id: i.id, client: i.client,
    period: i.period, amount: price, requestedBy: w.signer,
    reason: i.reason, requestedAt: w.now });
  if (!rec.success) {
    return marketingBillingRefuse("bad-input", "the top-up is not whole");
  }
  const made = await e.ports.store.create(i.client, "top-up", rec.data);
  if (!made.ok) {
    // the same top-up asked at the same instant: the first one stands
    const first = await e.ports.store.get(i.client, "top-up", i.id);
    if (first.ok) return first;
    return marketingBillingRefuse("store-failed", made.message);
  }
  return marketingOk({ record: rec.data, version: made.version });
}

async function charge(e: Env, i: TopIn, w: Who, amount: string) {
  return marketingTake(e, { client: i.client, signer: w.signer,
    cardRef: i.cardRef, id: i.id, amount,
    keyParts: [i.client, "top-up", i.id],
    part: { kind: "top-up", topUp: i.id, topUpAmount: amount },
    bind: async (tx, chargeId) => {
      const cur = await tx.get(i.client, "top-up", i.id);
      if (!cur.ok) return cur;
      return tx.replace(i.client, "top-up",
        { ...cur.record, charge: chargeId }, cur.version);
    } });
}

/** Billing. */
export type MarketingBilling = ReturnType<typeof marketingBilling>;
