// A signed event from the payment provider: verified through the
// port, applied once by its own id, and never trusted for an amount.
// The stored charge is the truth; a disagreement is a notice.
import type { MarketingCharge } from "@payroll/contract";
import { marketingMoneyToFils } from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import { marketingAuditNow, marketingKeyedId } from "./common";
import {
  marketingBillingRefuse, marketingTellOperator,
  type MarketingBillingAnswer, type MarketingBillingEnv,
} from "./billing-types";

type Env = MarketingBillingEnv;
type Found = { client: string; charge: MarketingCharge };

const KINDS = ["succeeded", "failed", "refunded", "disputed"];

async function locate(e: Env, ref: string): Promise<Found | null> {
  const all = await e.ports.store.operatorViewClientIds();
  if (!all.ok) return null;
  for (const client of all.clients) {
    const l = await e.ports.store.list(client, "charge",
      (c) => c.providerRef === ref);
    const hit = l.ok ? l.records[0] : undefined;
    if (hit) return { client, charge: hit.record };
  }
  return null;
}

async function seen(e: Env, f: Found, mark: string): Promise<boolean> {
  const t = await e.ports.audit.list(f.client);
  return t.ok && t.entries.some((x) => x.refersTo.includes(mark));
}

/** What the stored charge says about what the event says, if they
 * disagree: the notice kind to raise. */
function disagreement(kind: string, c: MarketingCharge): string | null {
  if (kind === "disputed") return "charge-disputed";
  if (kind === "succeeded") return c.state === "succeeded" ? null
    : "charge-disagrees";
  if (kind === "refunded") return c.state === "refunded" ? null
    : "refund-outside";
  return c.state === "failed" ? null : "charge-disagrees";
}

/** Applies a signed provider event once. */
export async function marketingHandleEvent(
  e: Env, i: { payload: string; signature: string },
): Promise<MarketingBillingAnswer<{ applied: boolean;
  notice: string | null }>> {
  const v = await e.ports.payments.verifyEvent(i.payload, i.signature);
  if (!v.ok) {
    return marketingBillingRefuse(
      v.code === "bad-signature" ? "bad-signature" : "bad-event", v.message);
  }
  const { id, type, providerRef } = v.event;
  const kind = type.split(".").pop() ?? "";
  if (!providerRef || !KINDS.includes(kind)) {
    return marketingBillingRefuse("bad-event", "an event we do not take");
  }
  const found = await locate(e, providerRef);
  if (!found) return marketingBillingRefuse("unknown-charge", "no such charge");
  const mark = marketingKeyedId("provider-event", id);
  if (await seen(e, found, mark)) {
    return marketingOk({ applied: false, notice: null });
  }
  return judge(e, found, kind, mark);
}

async function judge(e: Env, f: Found, kind: string, mark: string):
  Promise<MarketingBillingAnswer<{ applied: boolean;
    notice: string | null }>> {
  const theirs = await e.ports.payments.readCharge(f.client,
    f.charge.providerRef);
  const same = theirs.ok && marketingMoneyToFils(theirs.charge.amount)
    === marketingMoneyToFils(f.charge.amount);
  const notice = same ? disagreement(kind, f.charge) : "amount-mismatch";
  if (notice) {
    await marketingTellOperator(e.ports, f.client, notice, [f.charge.id]);
  }
  const a = await marketingAuditNow(e.ports, f.client,
    MARKETING_PROVIDER, "charge", [f.charge.id, mark]);
  if (a) return marketingBillingRefuse("audit-failed", a.message);
  if (!same) {
    return marketingBillingRefuse("amount-mismatch",
      "the provider's amount is not the stored one");
  }
  return marketingOk({ applied: true, notice });
}

const MARKETING_PROVIDER = {
  kind: "agent", agent: "operations-manager",
} as const;
