// Field kinds shared by the artifact schemas of the marketing module.
//
// Rule for optional keys: `.optional()` (or a nullable value) only where
// the template says the field is optional. A field loosened only because
// the pack's example lacks it carries `// TIGHTEN: <template wording>`
// on its line; those lines go back to the packs. A section is never
// simply absent: it is a section, a stated `notApplicable`, or the
// template does not have it.
import { z } from "zod";
import { MarketingAgentId, MarketingArtifactId } from "./marketing-org";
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

/** What a measured value counts, so a reader never guesses the unit. */
export const MarketingUnit = z.enum([
  "count", "percent", "ratio", "days", "hours", "stars", "aed",
]);
export type MarketingUnit = z.infer<typeof MarketingUnit>;

/** A measured value: `percent` is 0 to 100, `ratio` a multiple (2.58). */
export const MarketingMeasure = z.strictObject({
  value: z.number(),
  unit: MarketingUnit,
}).refine((m) => m.unit !== "percent" || (m.value >= 0 && m.value <= 100),
  { message: "a percent is from 0 to 100", path: ["value"] });
export type MarketingMeasure = z.infer<typeof MarketingMeasure>;

/** Dirhams as the `Money` string, or any other measured value. */
export const MarketingQuantity = z.union([Money, MarketingMeasure]);
export type MarketingQuantity = z.infer<typeof MarketingQuantity>;

/** An artifact id and the version of it a document is built from. */
export const MarketingRef = z.strictObject({
  artifact: MarketingArtifactId,
  version: z.number().int().min(1),
});
export type MarketingRef = z.infer<typeof MarketingRef>;

/** Who owns an item: an agent, a named person or role, or the client. */
export const MarketingOwner = z.union([
  MarketingAgentId,
  z.strictObject({ person: text(1, 120) }),
  z.literal("client"),
]);
export type MarketingOwner = z.infer<typeof MarketingOwner>;

/** A calendar month, YYYY-MM. */
export const MarketingPeriod = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
/** An ISO week, YYYY-Www. */
export const MarketingWeek = z.string()
  .regex(/^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$/);

/** A table of a template: an array of strict rows, columns are keys. */
export function marketingTable<R extends z.ZodType>(
  row: R, bounds: { min?: number; max?: number } = {},
) {
  let t = z.array(row);
  if (bounds.min !== undefined) t = t.min(bounds.min);
  if (bounds.max !== undefined) t = t.max(bounds.max);
  return t;
}

/** A section of the template that always applies. */
export function marketingSection<S extends z.ZodRawShape>(shape: S) {
  return z.strictObject(shape);
}

/** A section a client may skip: its content, or why it does not apply. */
export function marketingOptionalSection<S extends z.ZodRawShape>(
  shape: S,
) {
  return z.union([
    z.strictObject(shape),
    z.strictObject({ notApplicable: text(1, 300) }),
  ]);
}

/** A field the client may not have yet: the value, or how it is found. */
export function marketingKnown<T extends z.ZodType>(schema: T) {
  return z.union([schema, z.strictObject({ notKnown: text(1, 300) })]);
}

/** One KPI of a tree: baseline, floor, target, stretch and the basis. */
export const MarketingKpiRow = z.strictObject({
  name: text(1, 120),
  role: z.enum(["leading", "lagging", "guardrail"]),
  // TIGHTEN: "baseline, floor, target, stretch ... beside each number"
  baseline: MarketingQuantity.nullable(),
  floor: MarketingQuantity.nullable(), // TIGHTEN: same line
  target: MarketingQuantity,
  stretch: MarketingQuantity.nullable(), // TIGHTEN: same line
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
