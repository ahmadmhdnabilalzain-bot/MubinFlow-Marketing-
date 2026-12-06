// Calendar arithmetic Sync needs: the span of a period read so far.
/** The first and last day to read for a period, given today's date;
 * null when the period has not begun. */
export function syncSpan(period: string, today: string):
  [string, string] | null {
  const now = today.slice(0, 7);
  if (period > now) return null;
  if (period === now) return [`${period}-01`, today];
  const [y, m] = period.split("-").map(Number) as [number, number];
  const last = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  return [`${period}-01`, last];
}

/** A day with `days` added, as a date. */
export function syncAddDays(day: string, days: number): string {
  return new Date(Date.parse(day) + days * 86_400_000)
    .toISOString().slice(0, 10);
}
