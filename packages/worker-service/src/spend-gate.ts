// The payment gate as the service holds it (LEDGER 4ez, step 11). One
// question, two askers: a walk of the orchestrator asks it for a client
// and period; a queue worker asks it for a unit, in the Gulf month of
// now. Both read the same facts: the month's plan and its charge.
import {
  marketingSpendGate, type MarketingStore,
} from "@payroll/marketing/marketing";

export type SpendAnswer = { ok: true } | { ok: false; reason: string };

/** The gate for a walk: a client and a month. */
export type WalkGate = (client: string, month: string) =>
  Promise<SpendAnswer>;

/** The gate for a queue unit: only its client is needed. */
export type UnitGate = (u: { client: string }) => Promise<SpendAnswer>;

/** The Gulf month (UTC+4) of an instant in milliseconds. */
export const gulfMonth = (ms: number): string =>
  new Date(ms + 4 * 3_600_000).toISOString().slice(0, 7);

/** Both gates over one store. */
export function spendGates(store: MarketingStore, now: () => number):
  { walk: WalkGate; unit: UnitGate } {
  const walk = marketingSpendGate(store);
  return { walk, unit: (u) => walk(u.client, gulfMonth(now())) };
}
