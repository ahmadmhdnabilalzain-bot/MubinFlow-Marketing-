// Pays a month for the made-up client: a succeeded charge and the
// approved plan it pays for, as the product reads them (LEDGER 4ez,
// step 11). The month is taken from the pieces' own due instants by the
// product's rule, never from the clock. Called by the other scripts.
import { marketingFixture } from "@payroll/marketing/marketing";
import { monthOfDue } from "../src/server/data/revisions";
import { CLIENT } from "../../../packages/pilot/tests/kit";

type Store = {
  create(c: string, k: string, r: never): Promise<
    { ok: true } | { ok: false; message: string }>;
};

const id = (n: number) =>
  `00000000-0000-4000-8000-${(0xb00700 + n).toString(16).padStart(12, "0")}`;

/** Pays the month that holds `dueAt`; returns the month paid. */
export async function payMonthOf(store: Store, dueAt: string):
  Promise<string> {
  const period = monthOfDue(dueAt);
  const at = `${period}-06T09:00:00Z`;
  const charge = { ...marketingFixture("charge"), id: id(1),
    client: CLIENT, state: "succeeded", chargedAt: at,
    for: { kind: "plan", planApproval: id(2),
      contentCreatingBudget: "1500.00" } };
  const plan = { ...marketingFixture("plan-approval"), id: id(2),
    client: CLIENT, period, approvedAt: at, charge: id(1) };
  const both = [["charge", charge], ["plan-approval", plan]] as const;
  for (const [kind, rec] of both) {
    const w = await store.create(CLIENT, kind, rec as never);
    if (!w.ok) throw new Error(w.message);
  }
  return period;
}
