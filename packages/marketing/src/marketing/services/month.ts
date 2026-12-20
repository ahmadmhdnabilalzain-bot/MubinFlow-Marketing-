// The month a social service is sold by (LEDGER 4uo): which services
// are sold by it, and where one runs to. One copy, kept here because
// the signup and the renewal both need it and the signup already reads
// this package.
import { marketingPeriodFrom } from "@payroll/contract";

/** The services sold by the month (LEDGER 4uo). */
export const MARKETING_MONTHLY_SERVICES =
  ["organic-social", "paid-social"] as const;

/** Whether a service is sold by the month. */
export const marketingIsMonthly = (service: string | undefined): boolean =>
  (MARKETING_MONTHLY_SERVICES as readonly string[])
    .includes(service ?? "");

const pad = (n: number) => String(n).padStart(2, "0");
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m, 0))
  .getUTCDate();

/** The last day of the month that starts on a day: the day before the
 * same day of the next month; the last day of the next month when it
 * has no such day. Null when the start is not a date. */
export function marketingMonthEnd(start: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(start);
  if (!m || marketingPeriodFrom(start, 1) === null) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const ny = mo === 12 ? y + 1 : y;
  const nm = mo === 12 ? 1 : mo + 1;
  if (d > daysIn(ny, nm)) return `${ny}-${pad(nm)}-${pad(daysIn(ny, nm))}`;
  const first = `${ny}-${pad(nm)}-${pad(d)}`;
  const before = new Date(Date.parse(`${first}T00:00:00Z`) - 86_400_000);
  return before.toISOString().slice(0, 10);
}
