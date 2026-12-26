// The plan's documents are approved and released only once their period
// is paid, by the one reading of "paid" the orchestrator asks too.
import { marketingScreenOf } from "@payroll/engine/marketing";
import type { MarketingStore, MarketingStoreOps } from "../ports";
import { marketingPeriodAt } from "./period-at";
import { marketingPeriodPayment } from "./pay-period";
import { marketingActRefuse } from "./queue-types";

type Doc = { client: string; artifact: string; today: string;
  period?: string | undefined };

/** The refusal of a plan document whose period is not paid. */
export async function marketingUnpaidPlan(s: MarketingStoreOps, a: Doc) {
  if (marketingScreenOf(a.artifact as never) !== "plan") return null;
  const store = s as MarketingStore;
  const period = a.period ?? await marketingPeriodAt(s, a.client, a.today);
  if (period && (await marketingPeriodPayment(store, a.client, period))
    .paid) return null;
  return marketingActRefuse("not-in-force",
    `${a.artifact} is approved and released once the period is paid`);
}
