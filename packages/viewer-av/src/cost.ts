// Cost: estimated before the call from the price table, recorded
// after. Where the answer reports `usage` (total_input_tokens and the
// output and thinking totals) the figure recorded is worked out from
// it, marked "usage"; otherwise it is the estimate, marked "by table".
// Where the table is older than the age the host allows, nothing is
// called.
import { PRICES, TOKENS_PER_SECOND, type PriceRow } from "./source";

const PROMPT_TOKENS = 2000;
export const DEFAULT_OUT_TOKENS = 8192;
export const DEFAULT_CEILING_MICROS = 1_000_000;
const DAY = 86_400_000;

/** The price row for a model, or null when the table has none. */
export function priceOf(model: string): PriceRow | null {
  return PRICES.find((p) => p.model === model) ?? null;
}

/** The top of the range, in millionths of a US dollar: the film at
 * the page's tokens a second plus the prompt, and a full allowance of
 * output (thinking tokens are billed as output). One dollar per
 * million tokens is one micro-dollar a token. */
export function estimateMicros(row: PriceRow, lengthMs: number,
  outTokens = DEFAULT_OUT_TOKENS): number {
  const inTok = Math.ceil(lengthMs / 1000 * TOKENS_PER_SECOND)
    + PROMPT_TOKENS;
  return Math.ceil(inTok * row.inUsdPerM + outTokens * row.outUsdPerM);
}

/** Whole days between the row's date and `today` (YYYY-MM-DD). */
export function ageDays(row: PriceRow, today: string): number {
  return Math.floor((Date.parse(today) - Date.parse(row.readOn)) / DAY);
}

/** The cost of a call from the tokens the answer reports, in millionths
 * of a US dollar, rounded up. */
export function usageMicros(row: PriceRow,
  u: { inTok: number; outTok: number }): number {
  return Math.ceil(u.inTok * row.inUsdPerM + u.outTok * row.outUsdPerM);
}
