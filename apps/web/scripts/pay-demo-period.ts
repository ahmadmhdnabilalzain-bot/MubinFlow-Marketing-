// Pays a period for the made-up client: a succeeded charge and the
// approved plan it pays for, as the product reads them (LEDGER 4ez,
// step 11). The period starts on the day the pieces fall due, by the
// product's rule, never from the clock, and runs for the days given.
// Called by the other scripts.
import { marketingFixture } from "@payroll/marketing/marketing";
import { marketingPeriodFrom, marketingPeriodKey } from "@payroll/contract";
import { dayOfDue } from "../src/server/data/revisions";
import { CLIENT } from "../../../packages/pilot/tests/kit";

type Store = {
  create(c: string, k: string, r: never): Promise<
    { ok: true } | { ok: false; message: string }>;
  list(c: string, k: string): Promise<{ ok: true; records:
    { record: Record<string, unknown> }[] } | { ok: false }>;
};

const id = (n: number) =>
  `00000000-0000-4000-8000-${(0xb00700 + n).toString(16).padStart(12, "0")}`;

/** Pays the period that starts the day `dueAt` falls on and runs for
 * `days`; returns the key of the period paid. */
export async function payPeriodOf(store: Store, dueAt: string,
  days = 45): Promise<string> {
  const day = dayOfDue(dueAt);
  const period = marketingPeriodKey(marketingPeriodFrom(day, days)!);
  const at = `${day}T09:00:00Z`;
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
  // the queue reads documents under the period just paid: it needs the
  // scope the run was worked out for, under that period too
  const own = await store.list(CLIENT, "scope");
  const scope = own.ok ? own.records[0]?.record : undefined;
  if (scope !== undefined && scope["period"] !== period) {
    const w = await store.create(CLIENT, "scope",
      { ...scope, period } as never);
    if (!w.ok) throw new Error(w.message);
  }
  return period;
}
