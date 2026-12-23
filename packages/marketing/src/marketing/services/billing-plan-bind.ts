// Puts a paid plan in force from what its claim saved, so that whoever
// settles the charge (a later call, a provider's event) does it.
import type { MarketingCharge } from "@payroll/contract";
import {
  marketingOk, type MarketingAnswer, type MarketingStoreOps,
} from "../ports";

type Done = Promise<MarketingAnswer<object, string>>;

/** Keeps the plan approval the charge was claimed for, moving one left
 * on a failed charge to this one; null when the claim saved none. */
export function marketingBindSavedPlan(tx: MarketingStoreOps,
  client: string, c: MarketingCharge): Done | null {
  const f = c.for;
  if (f.kind !== "plan" || !f.approval) return null;
  const rec = { id: f.planApproval, client, ...f.approval, charge: c.id };
  return (async () => {
    const cur = await tx.get(client, "plan-approval", rec.id);
    if (!cur.ok) return tx.create(client, "plan-approval", rec);
    return cur.record.charge === c.id ? marketingOk()
      : tx.replace(client, "plan-approval", rec, cur.version);
  })();
}
