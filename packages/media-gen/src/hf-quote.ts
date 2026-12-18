// Reading the estimate endpoint's answer. For Happy Wan it gives no
// number, only the rule (read 2026-12-18): "USD per second by
// resolution: 480p $0.05; 720p $0.10; 1080p $0.20. Price = (total
// measured input video seconds + output seconds) x rate". The quote is
// that rate times the seconds, and a rate that no longer matches the
// price table is refused, never used.
import { refuse } from "./answer";
import { priceOf } from "./prices";
import { HIGGSFIELD_PRICES } from "./prices-higgsfield";
import type { HfPlan } from "./higgsfield-plan";
import type { Failure } from "./types";

const RATE = /(\d{3,4}p)\s*\$([0-9]+(?:\.[0-9]+)?)/g;

/** The micros a second at each tier, from the endpoint's own words. */
export function ratesIn(text: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const m of text.matchAll(RATE)) {
    out[m[1]!] = Math.round(Number(m[2]) * 1_000_000);
  }
  return out;
}

/** The quote for a plan, in micros, rounded up. `inputSeconds` is the
 * film seconds a request sends in (none from a request sheet). */
export function readQuote(body: string, p: HfPlan, inputSeconds = 0):
number | Failure {
  let j: { usd?: unknown; pricing_description?: unknown };
  try { j = JSON.parse(body); } catch {
    return refuse("higgsfield: the quote was not JSON; nothing was sent");
  }
  if (j.usd !== undefined) {
    const usd = Number(j.usd);
    return Number.isFinite(usd) ? Math.ceil(usd * 1_000_000 - 1e-6)
      : refuse("higgsfield: the quote was not a number");
  }
  if (typeof j.pricing_description !== "string") return refuse(
    "higgsfield: the quote has neither a figure nor a rate: nothing sent");
  const rate = ratesIn(j.pricing_description)[p.tier];
  const held = HIGGSFIELD_PRICES.rows[`${p.model.id}@${p.tier}`];
  if (rate === undefined || !held) return refuse(`higgsfield states no `
    + `rate for ${p.tier} on ${p.model.id}: nothing was sent`);
  if (rate !== held.micros) return refuse(`higgsfield now says ${rate} `
    + `millionths of a dollar a second at ${p.tier}; the table holds ${
      held.micros}: read the page again before a paid call`);
  return priceOf({ ...HIGGSFIELD_PRICES, rows: { r: held } }, "r",
    p.seconds + inputSeconds);
}
