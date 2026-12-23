// `ad_math`: the engine's own arithmetic for paid work and tracking
// names, so that no agent does a sum or a check by itself. The
// figures of each calculation are read by the engine's own schemas;
// here the input names the calculation and carries its figures.
import { z } from "zod";
import { MarketingClientId } from "./marketing-product-ids";

/** The roles that may call `ad_math`. */
export const MARKETING_ADMATH_CALLERS = ["ppc-specialist",
  "performance-lead", "marketing-analyst", "cro-specialist"] as const;

/** The calculations of `ad_math`. */
export const MARKETING_ADMATH_CALCS = [
  "break_even", "ad_profit", "forecast", "pacing", "pacing_days",
  "sample_size", "mde", "significance", "plan_check", "utm_build",
  "utm_check", "name_check", "name_clashes", "event_check", "primary_check",
] as const;

/** The name of one calculation. */
export const MarketingAdMathCalc = z.enum(MARKETING_ADMATH_CALCS);

/** `ad_math`: the calculation and its figures. */
export const MarketingAdMathInput = z.strictObject({
  client: MarketingClientId,
  calc: MarketingAdMathCalc,
  // bound: id: figure names
  figures: z.record(z.string().max(60), z.unknown())
    .refine((f) => Object.keys(f).length <= 40, "at most 40 figures"),
});
export type MarketingAdMathInput = z.infer<typeof MarketingAdMathInput>;
