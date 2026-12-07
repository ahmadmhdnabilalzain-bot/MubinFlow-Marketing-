// Gulf time for figures: a fixed offset of four hours, no daylight
// saving. A day is a Gulf date; a week is an ISO week.
const GULF_MS = 4 * 3_600_000;
const DAY_MS = 86_400_000;

/** The Gulf date of an instant. */
export const gulfDay = (iso: string): string =>
  new Date(Date.parse(iso) + GULF_MS).toISOString().slice(0, 10);

/** The Gulf hour (0 to 23) of an instant. */
export const gulfHour = (iso: string): number =>
  new Date(Date.parse(iso) + GULF_MS).getUTCHours();

/** The date `n` days after a date. */
export const dayPlus = (day: string, n: number): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS)
    .toISOString().slice(0, 10);

export { marketingIsoWeekOf as isoWeekOf } from "@payroll/engine/marketing";

/** The seven dates of the ISO week that holds `day`, Monday first. */
export function weekDaysOf(day: string): string[] {
  const dow = (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;
  const monday = dayPlus(day, -dow);
  return Array.from({ length: 7 }, (_, i) => dayPlus(monday, i));
}
