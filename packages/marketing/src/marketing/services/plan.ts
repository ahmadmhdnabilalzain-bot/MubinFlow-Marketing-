// The plan approval, once a period, by the client owner on the plan
// screen: the documents shown are checked, then billing takes the one
// charge. `settle` follows: it does nothing until the engine says the
// plan is in force.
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
import type { MarketingAnswer } from "../ports";

/** What `approve` answers with. */
export type MarketingPlanAnswer<T extends object> = MarketingAnswer<T,
  MarketingActCode | MarketingBillingCode>;

type Ports = MarketingActPorts;

/** Makes the plan approval, over billing's approval. */
export function marketingPlan(
  ports: Ports, billing: Pick<MarketingBilling, "approvePlan">,
  options: MarketingPlanOptions = {},
) {
  const guard = <R extends { ok: boolean }>(f: (i: unknown) => Promise<R>) =>
    (i: unknown) => marketingSafely(() => f(i), marketingRefuseInternal);
  return {
    /** The client owner approves the plan: its documents, then the charge. */
    approve: guard((i) => approve(ports, billing, i)),
    /** Applies the approval once the engine says the plan is in force. */
    settle: guard((i) => settle(ports, options, i)),
  };
}

/** The plan approval. */
export type MarketingPlan = ReturnType<typeof marketingPlan>;

async function approve(p: Ports, billing: Pick<MarketingBilling,
  "approvePlan">, input: unknown): Promise<MarketingPlanAnswer<object>> {
  const d = marketingDoor(MarketingPlanApproveIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const seat = await marketingSeat(p, i.session, i.client, ["client-owner"]);
  if (!seat.ok) return seat;
  const held = await marketingPlanCheck(p.store, i.client, i.period,
    i.documents);
  if (!held.ok) return held;
  const r = await billing.approvePlan({ ...i, standingReleases: [] });
  return r as MarketingPlanAnswer<object>;
}

async function settle(p: Ports, o: MarketingPlanOptions, input: unknown):
  Promise<MarketingActAnswer<object>> {
  const d = marketingDoor(MarketingPlanStateIn, input);
  if (!d.ok) return d;
  const day = await p.clock.localDate();
  if (!day.ok) return marketingActRefuse("no-clock", day.message);
  return marketingPlanSettle(p, o, d.value.client, d.value.period,
    day.date);
}
