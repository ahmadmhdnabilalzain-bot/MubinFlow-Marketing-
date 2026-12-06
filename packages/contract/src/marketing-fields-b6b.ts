import { z } from "zod";
import { text } from "./primitives";
import { marketingProse } from "./marketing-fields";

/** The result of one check. */
export const MarketingCheckResult = z.enum(["pass", "fail"]);

/** A field that reads text, or "Not applicable:" and why. */
export function marketingNotApplicableOr(max: number) {
  return z.union([
    marketingProse(max),
    z.strictObject({ notApplicable: text(1, 300) }),
  ]);
}

/** An impact, confidence or cost score from 1 to 5. */
export const MarketingScore = z.number().int().min(1).max(5);
