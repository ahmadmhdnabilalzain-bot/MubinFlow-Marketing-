// Rates: the dirhams for one US dollar on a date, with its source.
import type { MarketingRate } from "@payroll/contract";
import type { MarketingAnswer } from "./common";

/** Why Rates refused. */
export type MarketingRatesCode = "invalid-date" | "no-rate";

/** The rate source. */
export interface MarketingRates {
  /** The rate for a day: AED per US dollar, with the source. */
  rateOn(date: string):
  Promise<MarketingAnswer<{ rate: MarketingRate }, MarketingRatesCode>>;
}
