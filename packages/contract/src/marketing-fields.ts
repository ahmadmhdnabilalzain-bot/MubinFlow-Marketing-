import { z } from "zod";
import { Money, text } from "./primitives";

const PROSE = new RegExp("^[^\\u0000-\\u0008\\u000b-\\u001f" +
  "\\u007f-\\u009f\\u202a-\\u202e\\u2066-\\u2069]*$");

/** Markdown text: line feed and tab allowed, other controls not. */
export function marketingProse(max: number) {
  return z.string().trim().min(1).max(max).regex(PROSE);
}

/** A percentage from 0 to 100. */
export const MarketingPercent = z.number().min(0).max(100);

/** How a fact is known: the packs' S, O and A labels. */
export const MarketingEvidence = z.enum(["stated", "observed", "assumed"]);

/** What a number counts, so a reader never guesses the unit. */
export const MarketingUnit = z.enum([
  "aed", "count", "percent", "ratio", "days", "stars",
]);

/** One KPI of a tree: baseline, floor, target, stretch and the basis. */
export const MarketingKpiRow = z.strictObject({
  name: text(1, 120),
  role: z.enum(["leading", "lagging", "guardrail"]),
  unit: MarketingUnit,
  baseline: z.number().nullable(),
  floor: z.number().nullable(),
  target: z.number(),
  stretch: z.number().nullable(),
  basis: text(1, 300),
});
export type MarketingKpiRow = z.infer<typeof MarketingKpiRow>;

/** One line of a budget: where the AED goes. */
export const MarketingBudgetLine = z.strictObject({
  label: text(1, 120),
  amount: Money,
  note: text(1, 300).optional(),
});
export type MarketingBudgetLine = z.infer<typeof MarketingBudgetLine>;

/** A named person and the role they hold for the client. */
export const MarketingPerson = z.strictObject({
  name: text(1, 80),
  role: text(1, 120),
});
export type MarketingPerson = z.infer<typeof MarketingPerson>;
