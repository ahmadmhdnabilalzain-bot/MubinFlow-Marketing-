// Impressions and clicks from a budget and a rate: the sums the media
// flowchart uses (impressions = AED / CPM x 1,000; clicks = AED / CPC),
// worked at low, planning and high. A low rate gives the most
// impressions, so the ranges are crossed: `fewest` uses the high rate.
// For use by the admath files by import. Source for the sums:
// skills/ppc-specialist/playbooks/media-flowchart.md (2026-12-10).
import { z } from "zod";
import { rateRefuse } from "./rates-types";
import type { MarketingRate, MarketingRateRefusal } from "./rates-types";

const Spend = z.number().positive().max(1e9);

/** A count at the three rates. */
export type MarketingRateReach = {
  ok: true; fewest: number; planning: number; most: number;
  workings: string[];
};

/** How many impressions (CPM rows) or clicks (CPC rows) a budget buys. */
export function marketingRateReach(rate: MarketingRate, spend: unknown):
  MarketingRateReach | MarketingRateRefusal {
  const s = Spend.safeParse(spend);
  if (!s.success) {
    return rateRefuse("invalid-request", "spend is a positive AED figure");
  }
  if (rate.metric !== "cpm" && rate.metric !== "cpc") {
    return rateRefuse("invalid-request", `a ${rate.metric} rate gives no `
      + "impressions or clicks");
  }
  const k = rate.metric === "cpm" ? 1000 : 1;
  const per = (r: number): number => Math.floor(s.data / r * k);
  const unit = rate.metric === "cpm" ? "impressions" : "clicks";
  return { ok: true, fewest: per(rate.high), planning: per(rate.planning),
    most: per(rate.low), workings: [
      `${unit} at planning = ${s.data} / ${rate.planning}`
        + `${k === 1000 ? " x 1000" : ""} = ${per(rate.planning)}`,
      `${unit} range = ${per(rate.high)} (high rate) to `
        + `${per(rate.low)} (low rate)`] };
}
