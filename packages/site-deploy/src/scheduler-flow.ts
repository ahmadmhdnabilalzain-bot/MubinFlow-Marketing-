// The order watch over the real website-order flow (LEDGER 4rg): what
// the client owes now comes from the flow's own step and the record of
// when the order arrived at it; paid and the job from the flow's order
// file; the round count and the approval from the store. Nothing is fed
// by hand. The close marks the order's record closed, so the flow runs
// no further step (the worker's order job honours `closed`).
import type { MarketingStore } from "@payroll/marketing/marketing";
import type { OrderFacts, OrderWatch } from "./scheduler-orders";
import { rounds } from "./scheduler-orders-store";
import type { SchedulerRecords } from "./scheduler";

type Words = { en: string; ar: string };

/** The flow's door, as the worker's order job has it, plus the two
 * facts only the order file holds. */
export interface FlowOrders {
  orders(client: string): Promise<string[]>;
  state(client: string, order: string):
  Promise<{ step: string; done?: boolean }>;
  facts(client: string, order: string):
  Promise<{ paid: boolean; job?: string }>;
}

/** The record the worker's order job keeps for an order. */
type Seen = { step: string; since: string; done?: boolean;
  closed?: boolean };

export function flowOrderWatch(o: { store: MarketingStore;
  flow: FlowOrders; records: SchedulerRecords;
  /** What the client is asked at a step; null: the step is ours. */
  owes: (step: string) => Words | null }): OrderWatch {
  return {
    async facts(client): Promise<OrderFacts[]> {
      const out: OrderFacts[] = [];
      for (const order of await o.flow.orders(client)) {
        const seen = await o.records.get<Seen>("website-order",
          `${client}/${order}`);
        if (!seen || seen.closed) continue;
        const st = await o.flow.state(client, order);
        const owes = st.done ? null : o.owes(st.step);
        const f = await o.flow.facts(client, order);
        out.push({ order, ...(f.job ? { job: f.job } : {}),
          paid: f.paid, waiting: owes !== null,
          ...(owes ? { owes } : {}), waitingSince: seen.since,
          lastClientActionAt: seen.since,
          ...await rounds(o.store, client, f.job) });
      }
      return out;
    },
    async close(client, order, at) {
      const key = `${client}/${order}`;
      const seen = await o.records.get<Seen>("website-order", key);
      await o.records.put("website-order", key, { ...(seen ?? { step:
        "closed", since: at }), closed: true });
    },
  };
}
