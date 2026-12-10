// Spend watcher: small exact helpers. Money is compared in whole minor
// units (hundredths) so a sum of days never drifts.
import type { SpendDay } from "./spend-watch-types";

export const minor = (x: number) => Math.round(x * 100);
export const fmt = (m: number) => (m / 100).toFixed(2);
const DAY = 86_400_000;

/** Whole days from a to b, both YYYY-MM-DD, b - a. */
export const daysBetween = (a: string, b: string) =>
  Math.round((Date.parse(b) - Date.parse(a)) / DAY);

export function sumDays(rows: readonly SpendDay[]) {
  let spend = 0;
  let conversions = 0;
  let known = 0; // spend on days whose conversions were given
  for (const r of rows) {
    spend += minor(r.spend);
    if (r.conversions === null) continue;
    conversions += r.conversions;
    known += minor(r.spend);
  }
  return { spend, conversions, known };
}

/** Cost per result in minor units, or null when there is no result. */
export const costPerResult = (spend: number, conversions: number) =>
  conversions > 0 ? Math.round(spend / conversions) : null;

/** Rows of one campaign, one row per date summed, oldest first. */
export function campaignDays(rows: readonly SpendDay[], id: string) {
  const by = new Map<string, SpendDay>();
  for (const r of rows) {
    if (r.campaignId !== id) continue;
    const p = by.get(r.date);
    by.set(r.date, p ? { ...p, spend: p.spend + r.spend,
      conversions: p.conversions === null || r.conversions === null
        ? null : p.conversions + r.conversions } : { ...r });
  }
  return [...by.values()].sort((a, b) => a.date < b.date ? -1 : 1);
}
