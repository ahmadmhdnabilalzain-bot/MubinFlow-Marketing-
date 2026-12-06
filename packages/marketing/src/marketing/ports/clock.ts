// Clock: now as an instant, and the local date for the product's
// clients: Gulf time, four hours ahead of UTC, no summer time.
import type { MarketingAnswer } from "./common";

/** Why Clock refused: it never does, but the answer is uniform. */
export type MarketingClockCode = "unavailable";

/** Hours Gulf time is ahead of UTC, all year. */
export const MARKETING_GULF_OFFSET_HOURS = 4;

type R<T extends object> = Promise<MarketingAnswer<T, MarketingClockCode>>;

/** The clock. */
export interface MarketingClock {
  /** The present instant, as an ISO 8601 UTC timestamp. */
  now(): R<{ instant: string }>;
  /** The calendar date in Gulf time, YYYY-MM-DD. */
  localDate(): R<{ date: string }>;
}

/** The Gulf date of an instant. */
export function marketingGulfDate(instant: string): string {
  const ms = Date.parse(instant)
    + MARKETING_GULF_OFFSET_HOURS * 3_600_000;
  return new Date(ms).toISOString().slice(0, 10);
}
