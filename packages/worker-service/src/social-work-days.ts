// UAE working days for the social order (LEDGER 4xa, 4xb): Monday to
// Friday count; Saturday, Sunday and UAE public holidays do not. The
// holidays are the engine's own table (gulf-calendar-*.ts, UAE entries
// only, 4fq). A moving holiday whose date is only estimated counts as a
// holiday here (`latest`, the first day that is surely working), so a
// deadline is never set on a day that may turn out to be a day off.
// Time zone Asia/Dubai (UTC+4, no daylight saving).
import { gulfNextWorkingDay } from "@payroll/engine/marketing";

const DAY = 86_400_000;
const addDays = (day: string, n: number): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString()
    .slice(0, 10);

/** The first working day after `day` (a Gulf date). If the table
 * cannot answer, plain Monday to Friday is used. */
export function nextWorkingDay(day: string): string {
  const r = gulfNextWorkingDay({ country: "ae", date: day });
  if (r.ok) return r.latest;
  let d = addDays(day, 1);
  while ([0, 6].includes(new Date(`${d}T00:00:00Z`).getUTCDay())) {
    d = addDays(d, 1);
  }
  return d;
}

/** The Gulf date `n` working days after `day`; `day` itself is not
 * counted, whether or not it is a working day. */
export function addWorkingDays(day: string, n: number): string {
  let d = day;
  for (let i = 0; i < n; i++) d = nextWorkingDay(d);
  return d;
}

/** Working days after `from` up to and including `to`. */
export function workingDaysBetween(from: string, to: string): number {
  let n = 0;
  for (let d = from; d < to; n++) d = nextWorkingDay(d);
  return n;
}

/** Whether a Gulf date is a working day (not a weekend or holiday). */
export const isWorkingDay = (day: string): boolean =>
  addWorkingDays(addDays(day, -1), 1) === day;
