// Prices for the rows added in round 8, read on 2026-12-11 from the
// console's catalogue (https://dash.higgsfield.ai/api/v2/catalog-
// models/, the API list price in USD, not app credits). Both are
// starting rates ("from"), so each row is a floor, never a quote: the
// provider's own estimate is read before every paid call.
import type { PriceRow } from "./prices";
import { HF_PRICE_PAGE } from "./prices-hf-util";

const from = (family: string, micros: number): PriceRow => ({ micros,
  unit: "second", source: HF_PRICE_PAGE, floor: true,
  note: `${family}: from USD ${micros / 1_000_000} a second, read on `
    + "2026-12-11; the rate for this size and length: not found" });

export const HF_NEW_PRICES: Record<string, PriceRow> = {
  "alibaba/happy-wan/text-to-video": from("Happy Wan", 50_000),
  "alibaba/happy-wan-prime/text-to-video": from("Happy Wan Prime", 68_000),
};
