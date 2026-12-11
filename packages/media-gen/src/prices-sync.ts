// Sync's prices, read on 2026-12-11 from https://sync.so/pricing and
// https://sync.so/docs/product/billing. Lip-sync is billed per output
// frame; the page states a rate per frame for each plan. The rows
// below are the highest (Hobbyist and Creator), so an estimate is a
// ceiling: Growth takes 5% and Scale 20% off, which the page states.
// Dubbing and text-to-speech are billed per second of audio. The
// pages do not say whether a NO_OP, FAILED or REJECTED generation is
// billed (a refunded one is marked "refunded"): not found. Amounts
// are millionths of a US dollar. `provider` is "sync", which is not
// yet in `ProviderId` (`types.ts` is not edited by this unit), so the
// table has its own type and its own `syncPriceOf`.
import type { PriceRow } from "./prices";

export type SyncPriceTable = {
  provider: "sync"; currency: "USD"; readAt: string;
  rows: Readonly<Record<string, PriceRow>>;
};

const P = "https://sync.so/pricing";
const frame = (micros: number, note: string): PriceRow =>
  ({ micros, unit: "output frame", source: P, note });
const second = (micros: number, unit: string): PriceRow =>
  ({ micros, unit, source: P,
    note: "per second of audio, Hobbyist and Creator rate" });

export const SYNC_PRICES: SyncPriceTable = {
  provider: "sync", currency: "USD", readAt: "2026-12-11",
  rows: {
    "frame:sync-3": frame(5_330, "USD 0.00533; USD 0.13325 a second "
      + "at 25 fps"),
    "frame:react-1": frame(6_670, "USD 0.00667; USD 0.16675 a second "
      + "at 25 fps"),
    "frame:lipsync-2-pro": frame(3_330, "USD 0.00333; USD 0.08325 a "
      + "second at 25 fps"),
    "frame:lipsync-2": frame(2_000, "USD 0.002; USD 0.05 a second at "
      + "25 fps"),
    "frame:lipsync-1.9.0-beta": frame(1_000, "page lists lipsync-1.9.0 "
      + "at USD 0.001; the API names it lipsync-1.9.0-beta"),
    "dubbing:second": second(100_000, "second of dubbed audio"),
    "tts:second": second(4_000, "second of synthesised audio"),
  },
};

/** The micros for `quantity` units of a row, rounded up. */
export function syncPriceOf(row: string, quantity: number): number {
  const r = SYNC_PRICES.rows[row];
  if (!r) throw new Error(`no price row ${row}`);
  return Math.ceil(r.micros * quantity - 1e-9);
}

/** Whole days between the day the table was read and `now`. */
export function syncPriceAgeDays(now: string): number {
  const ms = Date.parse(now) - Date.parse(`${SYNC_PRICES.readAt}T00:00:00Z`);
  return Math.floor(ms / 86_400_000);
}
