// Calendar arithmetic Sync needs: the span of a period read so far.
import { marketingPeriodOf } from "@payroll/contract";

/** The first and last day of a period, always the whole period, so a
 * later read of a day replaces an earlier one; null when the period
 * has not begun or is not a period. */
export function syncSpan(period: string, today: string):
  [string, string] | null {
  const p = marketingPeriodOf(period);
  return p === null || p.start > today.slice(0, 10) ? null
    : [p.start, p.end];
}

/** A day with `days` added, as a date. */
export function syncAddDays(day: string, days: number): string {
  return new Date(Date.parse(day) + days * 86_400_000)
    .toISOString().slice(0, 10);
}
