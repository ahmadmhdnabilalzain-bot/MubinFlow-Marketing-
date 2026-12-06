// The facts of the period that a paid decision carries, read from the
// Store: the boosting budget, the campaigns, the actions and the spend.
import type { MarketingSpendFacts } from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import type { MarketingView } from "./orchestrator-facts";

/** The spend facts of the view's period for a client. */
export async function marketingSpendFacts(tx: MarketingStoreOps,
  v: MarketingView): Promise<MarketingSpendFacts> {
  const [b, c, a, e] = await Promise.all([
    tx.get(v.client, "period-budget", v.period),
    tx.list(v.client, "platform-campaign"),
    tx.list(v.client, "action"), tx.list(v.client, "spend-entry")]);
  return { budget: b.ok ? b.record.budgets.boostingAndOthers : "0.00",
    period: v.period,
    campaigns: c.ok ? c.records.map((r) => r.record) : [],
    actions: a.ok ? a.records.map((r) => r.record) : [],
    entries: e.ok ? e.records.map((r) => r.record) : [] };
}
