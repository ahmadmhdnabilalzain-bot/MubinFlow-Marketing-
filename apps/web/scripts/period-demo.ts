// The period of the made-up client's pieces. It starts on the day the
// pieces fall due, by the product's rule, never from the clock, and runs
// for the days given. Called by the other scripts.
import { marketingPeriodFrom, marketingPeriodKey } from "@payroll/contract";
import { dayOfDue } from "../src/server/data/revisions";
import { CLIENT } from "../../../packages/pilot/tests/kit";

type Store = {
  create(c: string, k: string, r: never): Promise<
    { ok: true } | { ok: false; message: string }>;
  list(c: string, k: string): Promise<{ ok: true; records:
    { record: Record<string, unknown> }[] } | { ok: false }>;
};

/** Opens the period that starts the day `dueAt` falls on and runs for
 * `days`; returns its key. */
export async function openPeriodOf(store: Store, dueAt: string,
  days = 45): Promise<string> {
  const day = dayOfDue(dueAt);
  const period = marketingPeriodKey(marketingPeriodFrom(day, days)!);
  // the queue reads documents under this period: it needs the scope the
  // run was worked out for, under that period too
  const own = await store.list(CLIENT, "scope");
  const scope = own.ok ? own.records[0]?.record : undefined;
  if (scope !== undefined && scope["period"] !== period) {
    const w = await store.create(CLIENT, "scope",
      { ...scope, period } as never);
    if (!w.ok) throw new Error(w.message);
  }
  return period;
}
