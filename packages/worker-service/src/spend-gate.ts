// The payment gate as the service holds it (LEDGER 4ez, step 11). One
// question, two askers: a walk of the orchestrator asks it for a client
// and period; a queue worker asks it for a unit, in the period of the
// client that holds the Gulf day of now. Both read the same facts: the
// period's plan and its charge.
import {
  marketingFreeTalkTurn, marketingPeriodAt, marketingSpendGate,
  marketingSubjectPeriod, marketingOwnTalk,
  type MarketingStore,
} from "@payroll/marketing/marketing";

export type SpendAnswer = { ok: true } | { ok: false; reason: string };

/** The gate for a walk: a client and a period (its key). */
export type WalkGate = (client: string, period: string) =>
  Promise<SpendAnswer>;

/** The gate for a queue unit: its client, and the task of an agent run,
 * which may be a talk turn that runs unpaid. */
export type UnitGate = (u: { client: string; payload?: unknown }) =>
  Promise<SpendAnswer>;

/** The Gulf day (UTC+4) of an instant in milliseconds. */
export const gulfDay = (ms: number): string =>
  new Date(ms + 4 * 3_600_000).toISOString().slice(0, 10);

/** Both gates over one store. */
export function spendGates(store: MarketingStore, now: () => number):
  { walk: WalkGate; unit: UnitGate } {
  const walk = marketingSpendGate(store);
  return { walk, unit: async (u) => {
    const task = (u.payload as { task?: { id?: string } } | null
      | undefined)?.task?.id;
    if (task && (await marketingOwnTalk(store, u.client, task)
      || await marketingFreeTalkTurn(store, u.client, task))) {
      return { ok: true };
    }
    const today = await marketingPeriodAt(store, u.client, gulfDay(now()));
    // a talk pays as the work it is about
    const period = task ? await marketingSubjectPeriod(store, u.client,
      task, today ?? "") || null : today;
    return period === null ? { ok: false, reason: "payment: the client "
      + "has no period today; the unit waits for an order and its payment" }
      : walk(u.client, period);
  } };
}
