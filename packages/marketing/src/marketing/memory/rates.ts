// One fixed demo rate, and it says so in its source.
import {
  marketingGuard, marketingOk, marketingRefuse, type MarketingRates,
} from "../ports";

/** The demo rate: the dirham's fixed peg, labelled as a demo. */
export function marketingDemoRates(): MarketingRates {
  const port: MarketingRates = {
    rateOn: async (date) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)
        || Number.isNaN(Date.parse(date))) {
        return marketingRefuse("invalid-date", "not a calendar date");
      }
      return marketingOk({ rate: {
        aedPerUsd: "3.6725", date,
        source: "demo: one fixed rate, not a market rate",
      } });
    },
  };
  return marketingGuard(port, "invalid-date");
}
