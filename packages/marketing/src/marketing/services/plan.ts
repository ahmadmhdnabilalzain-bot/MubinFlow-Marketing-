// The plan approval, once a period, by the client owner on the plan
// screen: the documents shown are checked, then billing takes the one
// charge. `settle` follows: it does nothing until the engine says the
// plan is in force.
import type { MarketingSigner } from "@payroll/contract";
import { marketingDoor, marketingRefuseInternal, marketingSafely }
  from "./common";
import type {
  MarketingBilling, MarketingBillingCode,
} from "./billing";
import { MarketingPlanStateIn } from "./input";
import { MarketingPlanApproveIn } from "./plan-input";
import { marketingPlanCheck } from "./plan-check";
import type { MarketingPlanOptions } from "./plan-stated";
import { marketingPlanSettle } from "./plan-settle";
import { marketingSeat } from "./queue-seat";
import type {
  MarketingActAnswer, MarketingActCode, MarketingActPorts,
} from "./queue-types";
import { marketingActRefuse } from "./queue-types";
import {
  marketingHolds, marketingOk, type MarketingAnswer,
  type MarketingBillingCapability,
} from "../ports";
import { MarketingPlanShown } from "./plan-shown";

export * from "./plan-fields";

/** What `approve` answers with. */
export type MarketingPlanAnswer<T extends object> = MarketingAnswer<T,
  MarketingActCode | MarketingBillingCode>;

type Ports = MarketingActPorts;

/** Makes the plan approval, over billing's approval. */
export function marketingPlan(
  ports: Ports,
  billing: Pick<MarketingBilling, "approvePlan" | "payHeld">,
  cap: MarketingBillingCapability, options: MarketingPlanOptions = {},
) {
  const guard = <R extends { ok: boolean }>(f: (i: unknown) => Promise<R>) =>
    (i: unknown) => marketingSafely(() => f(i), marketingRefuseInternal);
  return {
    /** The client owner approves the plan: its documents, then the charge. */
    approve: guard((i) => approve(ports, billing, cap, options, i)),
    /** Takes the payments a talk held, then settles their plans. */
    payHeld: async (c: MarketingBillingCapability, client: string) =>
      billing.payHeld({ client }, async (h) => !h.plan || (await settle(
        ports, options, c, { client, period: h.period })).ok),
    /** Applies the approval once the engine says the plan is in force.
     * Only the plan approval itself and billing's event path call it:
     * the caller holds the billing capability. */
    settle: async (c: MarketingBillingCapability, i: unknown) =>
      marketingSafely(() => settle(ports, options, c, i),
        marketingRefuseInternal),
  };
}

/** The plan approval. */
export type MarketingPlan = ReturnType<typeof marketingPlan>;

async function approve(p: Ports, billing: Pick<MarketingBilling,
  "approvePlan">, cap: MarketingBillingCapability, o: MarketingPlanOptions,
input: unknown): Promise<MarketingPlanAnswer<object>> {
  const d = marketingDoor(MarketingPlanApproveIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const seat = await marketingSeat(p, i.session, i.client, ["client-owner"]);
  if (!seat.ok) return seat;
  const held = await marketingPlanCheck(p.store, i.client, i.period,
    i.documents);
  if (!held.ok) return held;
  const kept = await keepShown(p, i, seat, held.hashes);
  if (!kept.ok) return kept;
  const r = await billing.approvePlan({ ...i, standingReleases: [] });
  if (!r.ok) return r as MarketingPlanAnswer<object>;
  const settled = await settle(p, o, cap, i);
  return { ...r, settled: settled.ok ? "done" : settled.code } as
    MarketingPlanAnswer<object>;
}

async function settle(p: Ports, o: MarketingPlanOptions,
  cap: MarketingBillingCapability, input: unknown):
  Promise<MarketingActAnswer<object>> {
  if (!marketingHolds(cap, "billing")) {
    return marketingActRefuse("wrong-role",
      "only the plan approval and billing settle a plan");
  }
  const d = marketingDoor(MarketingPlanStateIn, input);
  if (!d.ok) return d;
  const day = await p.clock.localDate();
  if (!day.ok) return marketingActRefuse("no-clock", day.message);
  return marketingPlanSettle(p, o, d.value.client, d.value.period,
    day.date);
}

/** Keeps what was shown, once, before the charge: the same approval
 * must name the same content if it is asked again. */
async function keepShown(p: Ports, i: { client: string; id: string;
  period: string }, seat: { signer: MarketingSigner; now: string },
hashes: { artifact: string; version: number; hash: string }[]):
  Promise<MarketingActAnswer<object>> {
  const rec = MarketingPlanShown.parse({ client: i.client, approval: i.id,
    period: i.period, by: seat.signer, at: seat.now,
    documents: hashes });
  const w = await p.store.create(i.client, "plan-shown", rec);
  if (w.ok) return marketingOk();
  if (w.code !== "exists") return marketingActRefuse("store-failed",
    w.message);
  const old = await p.store.get(i.client, "plan-shown", i.id);
  const same = old.ok && JSON.stringify(old.record.documents)
    === JSON.stringify(rec.documents);
  return same ? marketingOk() : marketingActRefuse("hash-changed",
    "this approval was made for other content");
}
