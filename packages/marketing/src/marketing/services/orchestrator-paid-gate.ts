// No plan work before payment (ruling 5dw): our own plan documents are
// neither made nor released until an order of the period is paid. A held
// or replaced order is not a paid one, and an unreadable store is not.
import type { MarketingStep } from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import { marketingPaidOrder } from "./paid-order";

export const MARKETING_PLAN_DOCUMENTS: readonly string[] = [
  "budget-allocation", "creative-direction", "content-calendar",
  "community-rules", "paid-media-plan"];

/** The steps that may go on, and those that wait for the payment. */
export async function marketingPaidGate(
  store: Pick<MarketingStoreOps, "list">, client: string, period: string,
  steps: readonly MarketingStep[],
): Promise<{ steps: MarketingStep[];
  waits: { task: string; why: string }[] }> {
  const ours = (s: MarketingStep) =>
    MARKETING_PLAN_DOCUMENTS.includes(s.artifact);
  if (!steps.some(ours)
    || await marketingPaidOrder(store, client, { period })) {
    return { steps: [...steps], waits: [] };
  }
  return { steps: steps.filter((s) => !ours(s)),
    waits: steps.filter(ours).map((s) => ({
      task: `${s.artifact}/${s.version}`,
      why: "it waits for the payment of this period" })) };
}
