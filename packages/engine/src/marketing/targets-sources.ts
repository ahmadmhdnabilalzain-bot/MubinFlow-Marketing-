// What a projection leans on: figures with the source of each. A
// figure with no source is not a basis. A published figure is operator
// data that goes stale like a price table.
import type { MarketingPlatformId, MarketingPublishedFigures } from
  "@payroll/contract";

/** Where an input comes from. */
export type TargetSource =
  | { kind: "own-reading"; note: string }
  | { kind: "leaders-median"; note: string }
  | { kind: "published"; note: string; address: string; readOn: string };

/** An input as a range, with its source. */
export type Ranged = { low: number; high: number; source: TargetSource };

/** The words that name a source in a basis. */
export function targetSourceWords(s: TargetSource): string {
  if (s.kind === "published") {
    return `published figure, ${s.address}, read ${s.readOn}`;
  }
  return `${s.kind === "own-reading" ? "the client's own reading"
    : "the leaders' median"}: ${s.note}`;
}

/** Whole days from one ISO date to another. */
export function targetDaysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`)
    - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** Whether a range may be used: both ends are finite, from nought, and
 * in order, and a published source names an address and a date. */
export function targetRangedOk(r: Ranged | undefined): r is Ranged {
  if (!r) return false;
  const ends = Number.isFinite(r.low) && Number.isFinite(r.high)
    && r.low >= 0 && r.low <= r.high;
  const s = r.source;
  const named = s.note.trim().length > 0 || s.kind === "published";
  const dated = s.kind !== "published"
    || (s.address.trim() !== "" && /^\d{4}-\d{2}-\d{2}$/.test(s.readOn));
  return ends && named && dated;
}

/** A published figure for a measure and a platform as a range, or
 * undefined where none is held or the one held is older than its
 * `validDays` on `today`. */
export function targetPublished(
  table: MarketingPublishedFigures | undefined, measure: string,
  platform: MarketingPlatformId, today: string,
): Ranged | undefined {
  const row = table?.rows.find((r) => r.measure === measure
    && r.platform === platform);
  if (!row) return undefined;
  if (targetDaysBetween(row.readOn, today) > row.validDays) return undefined;
  return { low: row.low, high: row.high, source: { kind: "published",
    note: row.note ?? row.measure, address: row.address,
    readOn: row.readOn } };
}
