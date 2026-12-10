// The price record of one call. Prices read on 2026-12-10 from
//   https://ai.google.dev/gemini-api/docs/pricing
// (paid tier, standard, US dollars per million tokens, output
// including thinking tokens): gemini-4-neon 3.00 in, 15.00 out;
// gemini-4-hydrogen 1.50 in, 7.50 out (the same as the table in
// source.ts). Carbon's row stays as source.ts has it. A row older
// than the age the host allows is a refusal to call, as in cost.ts.
import { ageDays, priceOf, usageMicros } from "./cost";
import type { Usage } from "./gemini";
import { PRICES, type PriceRow } from "./source";

export const PRICES_READ_ON = "2026-12-10";
export const MORE_PRICES: readonly PriceRow[] = [
  { model: "gemini-4-neon", inUsdPerM: 3, outUsdPerM: 15,
    readOn: PRICES_READ_ON, note: "output includes thinking tokens" },
];

/** The row for a model: the newest read wins over the base table. */
export function rowFor(model: string): PriceRow | null {
  const all = [...PRICES, ...MORE_PRICES].filter((p) => p.model === model);
  all.sort((a, b) => b.readOn.localeCompare(a.readOn));
  return all[0] ?? priceOf(model);
}

export type PriceRecord = {
  model: string; attempts: number; waitedMs: number;
  inTok?: number; outTok?: number; costMicros: number;
  basis: "usage" | "none"; priceReadOn: string;
};

/** The record: cost from the reported tokens, or nothing charged to
 * the table when the answer reported none (basis "none"). */
export function priceRecord(model: string, row: PriceRow,
  u: Usage | undefined, attempts: number, waitedMs: number): PriceRecord {
  return { model, attempts, waitedMs, priceReadOn: row.readOn,
    ...(u ? { inTok: u.inTok, outTok: u.outTok } : {}),
    costMicros: u ? usageMicros(row, u) : 0,
    basis: u ? "usage" : "none" };
}

/** Whether the row is too old to trust for the day `today`. */
export function stale(row: PriceRow, today: string, maxDays = 30): boolean {
  return ageDays(row, today) > maxDays;
}
