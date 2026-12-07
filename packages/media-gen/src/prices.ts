// A price table is data: each figure keeps the address and the date it
// was read, its unit and its currency. Amounts are millionths of a US
// dollar; every sum rounds up.
import type { ProviderId } from "./types";

/** One figure from a provider's page. */
export type PriceRow = {
  /** Millionths of a dollar for one `unit`. */
  micros: number;
  /** What one unit is, in words. */
  unit: string;
  /** The page the figure was read from. */
  source: string;
  /** What the page says about it, or that it states nothing. */
  note?: string;
  /** The figure is a starting rate, a lower bound and not a price. */
  floor?: boolean;
};

/** A provider's prices, as read on one day. */
export type PriceTable = {
  provider: ProviderId;
  currency: "USD";
  /** The day the pages were read, `YYYY-MM-DD`. */
  readAt: string;
  rows: Readonly<Record<string, PriceRow>>;
};

/** The micros for `quantity` units of a row, rounded up. */
export function priceOf(t: PriceTable, row: string, quantity: number):
number {
  const r = t.rows[row];
  if (!r) throw new Error(`no price row ${row}`);
  return Math.ceil(r.micros * quantity - 1e-9);
}

/** Whole days between the day the table was read and `now`. */
export function priceAgeDays(t: PriceTable, now: string): number {
  const ms = Date.parse(now) - Date.parse(`${t.readAt}T00:00:00Z`);
  return Math.floor(ms / 86_400_000);
}
