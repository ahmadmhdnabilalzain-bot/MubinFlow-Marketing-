// What a plan approval and a top-up each hand to `marketingTake`: the
// amount, the key of the claim and what goes in force with the charge.
import type { MarketingSigner } from "@payroll/contract";
import { marketingOk } from "../ports";
import type { MarketingTake } from "./billing-charge";

type Who = { signer: MarketingSigner; now: string };
type Of = { client: string; id: string; cardRef: string };
type Plan = Of & { period: string;
  documents: { artifact: string; version: number }[];
  standingReleases: string[] };
type Budgets = { contentCreating: string; boostingAndOthers: string };

export function marketingPlanRecord(i: Plan, w: Who, budgets: Budgets,
  charge: string) {
  return { id: i.id, client: i.client, period: i.period,
    approvedBy: w.signer, approvedAt: w.now, budgets,
    documents: i.documents, standingReleases: i.standingReleases,
    charge };
}

export function marketingPlanTake(i: Plan, w: Who, budgets: Budgets,
  amount: string): MarketingTake {
  const record = (charge: string) =>
    marketingPlanRecord(i, w, budgets, charge);
  return { client: i.client, signer: w.signer,
    cardRef: i.cardRef, id: i.id, amount,
    keyParts: [i.client, "plan", i.period],
    part: { kind: "plan", planApproval: i.id,
      contentCreatingBudget: amount,
      approval: { period: i.period, approvedBy: w.signer,
        approvedAt: w.now, budgets, documents: i.documents,
        standingReleases: i.standingReleases } },
    bind: async (tx, chargeId) => {
      // an approval left on a charge that failed moves to the paid one
      const cur = await tx.get(i.client, "plan-approval", i.id);
      if (!cur.ok) {
        return tx.create(i.client, "plan-approval", record(chargeId));
      }
      return cur.record.charge === chargeId ? marketingOk()
        : tx.replace(i.client, "plan-approval", record(chargeId),
          cur.version);
    } };
}

export function marketingTopUpTake(i: Of, w: Who, amount: string):
  MarketingTake {
  return { client: i.client, signer: w.signer,
    cardRef: i.cardRef, id: i.id, amount,
    keyParts: [i.client, "top-up", i.id],
    part: { kind: "top-up", topUp: i.id, topUpAmount: amount },
    bind: async (tx, chargeId) => {
      const cur = await tx.get(i.client, "top-up", i.id);
      if (!cur.ok) return cur;
      return tx.replace(i.client, "top-up",
        { ...cur.record, charge: chargeId }, cur.version);
    } };
}
