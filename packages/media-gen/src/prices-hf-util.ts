// How a Higgsfield price row is made from what the console's model list
// shows. The list gives one rate for each model family: "exact", or
// "from" (a starting rate). The pages for developers give no rate for
// a size, a length or a workflow, so a "from" row is a lower bound
// (`floor`), never a quote, and says so in its note.
import type { PriceRow } from "./prices";

/** The page the figures were read from, on 2026-12-06. */
export const HF_PRICE_PAGE = "https://open.higgsfield.ai/explore";

const usd = (micros: number) => `USD ${micros / 1_000_000}`;

/** A rate the console shows as "exact" for the model's own mode. */
export const hfExact = (family: string, micros: number,
  unit: "second" | "picture"): PriceRow => ({ micros, unit,
  source: HF_PRICE_PAGE,
  note: `${family}: ${usd(micros)} a ${unit}, shown as exact` });

/** A starting rate shown for a family: a floor, not a price. */
export const hfFrom = (family: string, micros: number,
  unit: "second" | "picture"): PriceRow => ({ micros, unit,
  source: HF_PRICE_PAGE, floor: true,
  note: `${family} family, from ${usd(micros)} a ${unit}; the rate for `
    + "this workflow, size and length: not found" });
