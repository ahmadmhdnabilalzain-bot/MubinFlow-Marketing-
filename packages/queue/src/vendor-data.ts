// The vendor data files, read as data: limits (one row per model and
// tier, with the page and day it was read) and prices (with the day, so
// an old table refuses to estimate).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { LimitRow } from "./limits";

const dir = (f: string) => fileURLToPath(new URL(`../data/${f}`,
  import.meta.url));
const read = (f: string) => JSON.parse(readFileSync(dir(f), "utf8"));

/** Limit rows for one model at one tier, as the queue stores them; the
 * key is the product's own name for the account's key. */
export function limitRowsFor(model: string, tier: string,
  keyId = "default", file = read("vendor-limits.json")): LimitRow[] {
  const f = (file.rows as Record<string, unknown>[]).find((r) =>
    r.model === model && r.tier === tier);
  if (!f) return [];
  return ["requests", "input-tokens", "output-tokens"].map((dim) => ({
    vendor: `anthropic:${model}`, keyId, dim, perMin: Number(f[dim]),
    perDay: null, sourceUrl: String(f.sourceUrl),
    readOn: String(f.readOn) }));
}

export type ModelPrice = { input: number; output: number;
  cacheWrite5m: number; cacheRead: number;
  /** The most the model writes in one reply (its own maximum); none
   * on a row an operator priced: `MODEL_MAX_OUTPUT`. */
  maxOutput?: number };

/** What the current models write in one reply at most. */
export const MODEL_MAX_OUTPUT = 128_000;

export type PriceTable = { readOn: string; maxAgeDays: number;
  models: Record<string, ModelPrice> };

/** The price table from the data file. */
export const priceTable = (): PriceTable => read("model-prices.json");

/** The price of a model, or why there is none (unknown model, or a
 * table older than its own limit). */
export function priceOf(model: string, today: string,
  t: PriceTable = priceTable()): ModelPrice | { refused: string } {
  const age = (Date.parse(today) - Date.parse(t.readOn)) / 86_400_000;
  if (!(age <= t.maxAgeDays)) {
    return { refused: `the price table was read on ${t.readOn}` };
  }
  return t.models[model] ?? { refused: `no price for ${model}` };
}

/** Millionths of a dollar for the tokens of one reply. */
export function costOf(p: ModelPrice, u: { input: number; output: number;
  cacheWrite: number; cacheRead: number }): number {
  return Math.round(u.input * p.input + u.output * p.output
    + u.cacheWrite * p.cacheWrite5m + u.cacheRead * p.cacheRead);
}
