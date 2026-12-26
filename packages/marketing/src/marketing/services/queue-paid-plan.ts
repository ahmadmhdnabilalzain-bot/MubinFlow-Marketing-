// The paid period's plan and its documents. A document of the plan is
// approved and released only once that period is paid, and each one the
// client releases is named on the plan record, so what rests on it (the
// standing records) rests on the client's own approval.
import {
  marketingPlanInForce, marketingScreenOf,
} from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import { marketingActRefuse } from "./queue-types";

type Doc = { client: string; artifact: string; version: number;
  period?: string | undefined };

/** The plan in force for this period, or for any where the document
 * names none. */
async function paidPlan(s: MarketingStoreOps, a: Doc) {
  const plans = await s.list(a.client, "plan-approval",
    (p) => a.period === undefined || p.period === a.period);
  const charges = await s.list(a.client, "charge");
  if (!plans.ok || !charges.ok) return null;
  const state = new Map(charges.records.map((c) =>
    [c.record.id, c.record.state]));
  return plans.records.find((p) => marketingPlanInForce({ approved: true,
    nothingToCharge: !p.record.charge,
    chargeState: p.record.charge ? state.get(p.record.charge) : undefined }))
    ?? null;
}

const planDoc = (a: Doc) =>
  marketingScreenOf(a.artifact as never) === "plan";

/** The refusal of a plan document whose period is not paid. */
export async function marketingUnpaidPlan(s: MarketingStoreOps, a: Doc) {
  if (!planDoc(a) || await paidPlan(s, a)) return null;
  return marketingActRefuse("not-in-force",
    `${a.artifact} is approved and released once the period is paid`);
}

export async function marketingNameOnPlan(s: MarketingStoreOps, a: Doc) {
  if (!planDoc(a)) return;
  const plan = await paidPlan(s, a);
  if (!plan || plan.record.documents.some((d) =>
    d.artifact === a.artifact && d.version === a.version)) return;
  await s.replace(a.client, "plan-approval", { ...plan.record, documents:
    [...plan.record.documents, { artifact: a.artifact as never,
      version: a.version }] }, plan.version);
}
