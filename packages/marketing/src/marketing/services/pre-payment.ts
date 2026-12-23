// What is made before the client has paid: the study, which is all that
// the recommendation and the win plan need, read from the lifecycle
// itself. It is made for the first period only.
import {
  MARKETING_LIFECYCLE, marketingPeriodKey, marketingPeriodOf,
  type MarketingArtifactId, type MarketingPlanPeriod,
} from "@payroll/contract";
import type { MarketingStore } from "../ports";

type Need = { artifact: string; whenId?: string };
type Row = { needs: readonly Need[]; needsWhen?: readonly Need[];
  needsV2?: readonly Need[] };

/** A request the client files is bought work, never part of the study. */
const BOUGHT = "work-from-request";
const RIVALS = "competitor-watch";

function closure(roots: readonly string[]): ReadonlySet<string> {
  const rows = MARKETING_LIFECYCLE as unknown as Record<string, Row>;
  const out = new Set<string>();
  const todo = [...roots];
  for (let id = todo.pop(); id !== undefined; id = todo.pop()) {
    if (out.has(id)) continue;
    out.add(id);
    const r = rows[id];
    for (const n of [...(r?.needs ?? []), ...(r?.needsWhen ?? []),
      ...(r?.needsV2 ?? [])]) {
      if (n.whenId !== BOUGHT) todo.push(n.artifact);
    }
  }
  return out;
}

export const MARKETING_PRE_PAYMENT: ReadonlySet<string> = closure([
  "agency-recommendation", "win-plan" satisfies MarketingArtifactId]);

const endOf = (key: string) => {
  const p = marketingPeriodOf(key);
  return p ? { start: p.start, days: p.days, end: new Date(
    Date.parse(p.start) + (p.days - 1) * 86_400_000).toISOString()
    .slice(0, 10) } : null;
};

/** Whether the client had a period before this one: a paid one, or one
 * of more than a day in which work was done. */
async function hadEarlier(store: MarketingStore, client: string,
  period: string): Promise<boolean> {
  const now = endOf(period);
  const [plans, orders, tasks] = await Promise.all([
    store.list(client, "plan-approval"), store.list(client, "signup-order"),
    store.list(client, "task")]);
  if (!now || !plans.ok || !orders.ok || !tasks.ok) return true;
  const before = (key: string, long: boolean) => {
    const p = endOf(key);
    return p !== null && p.end < now.start && (!long || p.days > 1);
  };
  return plans.records.some((r) => before(r.record.period, false))
    || orders.records.some((r) => r.record.state === "paid"
      && r.record.tier !== "study" && before(marketingPeriodKey(
      r.record.period as MarketingPlanPeriod), false))
    || tasks.records.some((r) => before(r.record.period, true));
}

/** The study order, when a fee is set, is paid. */
async function studyOpen(store: MarketingStore, client: string):
  Promise<boolean> {
  const l = await store.list(client, "signup-order",
    (o) => o.tier === "study");
  return l.ok && (l.records.length === 0
    || l.records.some((r) => r.record.state === "paid"));
}

/** May this document be made before the period is paid? The rivals
 * watch, a recurring one, once only. */
export async function marketingFreeBeforePayment(store: MarketingStore,
  s: { client: string; period: string; artifact: string }):
  Promise<boolean> {
  if (s.artifact === RIVALS) {
    const had = await store.list(s.client, "document",
      (d) => d.envelope.artifact === RIVALS
        && ["signed-off", "released"].includes(d.envelope.status));
    if (!had.ok || had.records.length > 0) return false;
  } else if (!MARKETING_PRE_PAYMENT.has(s.artifact)) return false;
  return await studyOpen(store, s.client)
    && !await hadEarlier(store, s.client, s.period);
}
