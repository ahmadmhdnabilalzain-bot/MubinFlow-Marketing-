// The order facts the rules need, read from the store's own records:
// payment from the sign-up order, the revision rounds from the job's
// adjustment records, the approval from the final approval. A fact
// correction (4rl) leaves no round, so it cannot move the seven days.
// What the client owes now is said by the host (`step`), because only
// the order's flow knows its step.
import type { MarketingStore } from "@payroll/marketing/marketing";
import type { OrderFacts, OrderWatch } from "./scheduler-orders";

/** Where the order stands with the client, as the flow says. */
export type StepSaid = { waiting: boolean; owes?: { en: string;
  ar: string }; waitingSince: string; lastClientActionAt: string };

export function storeOrderWatch(store: MarketingStore,
  step: (client: string, order: string) => Promise<StepSaid | null>,
  close?: OrderWatch["close"]): OrderWatch {
  return { ...(close ? { close } : {}), async facts(client) {
    const orders = await store.list(client, "signup-order");
    if (!orders.ok) return [];
    const jobs = await store.list(client, "job");
    const out: OrderFacts[] = [];
    for (const { record: o } of orders.records) {
      const said = await step(client, o.id);
      if (said === null) continue;
      const job = jobs.ok ? jobs.records.find((j) => j.record.order
        === o.id)?.record.number : undefined;
      out.push({ order: o.id, ...(job ? { job } : {}),
        paid: o.state === "paid", ...said,
        ...await rounds(store, client, job) });
    }
    return out;
  } };
}

export async function rounds(store: MarketingStore, client: string,
  job: string | undefined) {
  if (!job) return { approved: false, roundsUsed: 0 };
  const r = await store.list(client, "job-adjustment",
    (x) => x.jobNumber === job && x.done);
  const a = await store.list(client, "job-approval",
    (x) => x.jobNumber === job);
  const done = (r.ok ? r.records : []).map((x) => x.record.doneAt ?? "")
    .sort();
  return { approved: a.ok && a.records.length > 0,
    roundsUsed: done.length, ...(done.length > 0
      ? { lastRoundAt: done[done.length - 1]! } : {}) };
}
