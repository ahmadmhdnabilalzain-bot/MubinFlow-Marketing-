// Days as the platform counts them: UTC, as Unix seconds.
const DAY = /^\d{4}-\d{2}-\d{2}$/;
export const isDay = (v: unknown): v is string =>
  typeof v === "string" && DAY.test(v) && !Number.isNaN(Date.parse(v));
/** Seconds at the start of a UTC day. */
export const startOf = (d: string): number => Date.parse(d) / 1000;
/** The days from `from` to `to`, both included. */
export function daysBetween(from: string, to: string): string[] {
  const out: string[] = [];
  for (let t = Date.parse(from); t <= Date.parse(to); t += 86_400_000) {
    out.push(new Date(t).toISOString().slice(0, 10));
  }
  return out;
}
/** The day before an instant. */
export const dayBefore = (instant: string): string =>
  new Date(Date.parse(instant) - 86_400_000).toISOString().slice(0, 10);
/** `n` days before a day. */
export const minusDays = (d: string, n: number): string =>
  new Date(Date.parse(d) - n * 86_400_000).toISOString().slice(0, 10);
