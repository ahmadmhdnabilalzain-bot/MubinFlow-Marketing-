// The KPI tree's input: the targets a strategy states, from revenue
// down to spend. Only revenue and the value of one sale are needed;
// each other figure is checked when stated and worked out when not.
import { z } from "zod";
import { amFraction, amPositive } from "./admath-input";

/** The strategy's targets. Rates are shares (0.02 is two percent);
 * money is in one currency, named by the caller. */
export const KpiTreeInput = z.strictObject({
  revenue: amPositive,
  /** What one sale brings in. */
  valuePerSale: amPositive,
  /** Results that become sales (a lead closes, a visit buys). */
  closeRate: amFraction.optional(),
  /** Clicks that become results. */
  clickToResult: amFraction.optional(),
  /** Impressions that become clicks. */
  ctr: amFraction.optional(),
  /** Cost per click and per 1,000 impressions. */
  cpc: amPositive.optional(),
  cpm: amPositive.optional(),
  /** Counts the strategy states, checked against the tree. */
  sales: amPositive.optional(),
  results: amPositive.optional(),
  clicks: amPositive.optional(),
  impressions: amPositive.optional(),
  spend: amPositive.optional(),
  roas: amPositive.optional(),
  /** The share of the price left after the cost of a sale. */
  margin: amFraction.optional(),
  /** How far a stated figure may sit from the tree's, as a share. */
  tolerance: z.number().min(0).max(0.05).default(0.01),
});
/** The targets, as written. */
export type MarketingKpiTreeInput = z.input<typeof KpiTreeInput>;
/** The targets, as read. */
export type MarketingKpiTargets = z.infer<typeof KpiTreeInput>;
