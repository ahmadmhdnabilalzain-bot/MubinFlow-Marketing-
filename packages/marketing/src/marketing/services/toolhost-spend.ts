// The facts of the period that a paid decision carries, read from the
// Store: the boosting budget, the campaigns, the actions and the spend.
import type { MarketingSpendFacts } from "@payroll/engine/marketing";
import { MARKETING_ACTION_CLASSES } from "@payroll/contract";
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

/** The refusal for an action that spends when the period has no budget
 * entered: no budget is not a budget of zero, and nothing starts. */
export async function marketingNoBudgetFor(tx: MarketingStoreOps,
  client: string, period: string, action: string): Promise<string | null> {
  const kind = MARKETING_ACTION_CLASSES.find((c) => c.id === action)?.kind;
  if (kind !== "paid") return null;
  const b = await tx.get(client, "period-budget", period);
  return !b.ok && b.code === "not-found"
    ? "no budget is entered yet: nothing that spends can start" : null;
}
