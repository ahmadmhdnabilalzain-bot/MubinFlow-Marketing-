// The services of a job: the ids the product names, and the scope
// stored for a client's period.
import { marketingOrderPlanKey } from "@payroll/contract";
import { marketingOwnClient, marketingOwnServices }
  from "@payroll/marketing/marketing";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { MarketingTask } from "@payroll/contract";
import type { MarketingStoreOps } from "@payroll/marketing/marketing";

/** Every service id the product names (`org/services.json`). */
export function serviceIds(root: string): string[] {
  const all = JSON.parse(readFileSync(path.join(root, "org",
    "services.json"), "utf8")) as { services: { id: string }[] };
  return all.services.map((s) => s.id);
}

type Store = Pick<MarketingStoreOps, "get" | "list">;
const TALK: readonly string[] = ["consult", "escalation"];

/** The period of the work a task is about: a talk's asker's task, else
 * its own. */
async function workPeriod(store: Store, t: MarketingTask) {
  if (!TALK.includes(t.artifact) || !t.key) return t.period;
  const c = await store.get(t.client, "consult", t.key);
  if (!c.ok) return t.period;
  const w = await store.get(t.client, "task", c.record.askerTask);
  return w.ok ? w.record.period ?? t.period : t.period;
}

/** What was bought for the work of `period`: the paid order of that very
 * period; a talk walked before any work has one, its only paid order's.
 * A talk before payment takes its intake chats'. */
async function bought(store: Store, t: MarketingTask, period: string) {
  // our own order's client buys nothing: its orders name the service
  if (marketingOwnClient(t.client)) return marketingOwnServices(t.client);
  const l = await store.list(t.client, "signup-order");
  const paid = l.ok ? l.records.map((r) => r.record)
    .filter((o) => o.state === "paid" && o.service !== undefined) : [];
  const own = paid.filter((o) => marketingOrderPlanKey(o) === period);
  const orders = own.length > 0 ? own
    : TALK.includes(t.artifact) && paid.length === 1 ? paid : [];
  if (orders.length > 0) {
    return [...new Set(orders.map((o) => o.service as string))];
  }
  if (paid.length > 0 || t.step !== "loop-talk-turn") return [];
  const chats = await store.list(t.client, "intake-chat");
  return chats.ok
    ? [...new Set(chats.records.map((c) => c.record.service))] : [];
}

/** The services of a task's job: the scope stored for its client and
 * period, else what the paid order of its work bought, with no month
 * planned. A scope that cannot be built is an error, not "all". */
export function storedServices(store: Store):
  (t: MarketingTask) => Promise<readonly string[]> {
  return async (t) => {
    const period = await workPeriod(store, t);
    const r = await store.get(t.client, "scope", period ?? t.period);
    if (r.ok) return r.record.inScope;
    const own = await bought(store, t, period ?? t.period);
    if (own.length > 0) return own;
    throw new Error(`no scope stored for ${t.client} `
      + `${period}: ${r.message}`);
  };
}
