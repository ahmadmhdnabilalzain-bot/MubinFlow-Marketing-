// Field kinds shared by the artifact schemas of the marketing module.
//
// Rule for optional keys: `.optional()` (or a nullable value) only where
// the template says the field is optional. Where a pack's example lacks
// a field, the fixture is patched and the patch is recorded in
// `<id>.patches.json`; the schema stays tight. A section is never
// simply absent: it is a section, a stated `notApplicable`, or the
// template does not have it.
import { z } from "zod";
import { MarketingAgentId, MarketingArtifactId } from "./marketing-org";
import { IsoDate, MARKETING_RUNAWAY_CHARS, Money, text }
  from "./primitives";

const PROSE = new RegExp("^[^\\u0000-\\u0008\\u000b-\\u001f" +
  "\\u007f-\\u009f\\u202a-\\u202e\\u2066-\\u2069]*$");

/** Markdown text: line feed and tab allowed, other controls not.
 * `aim` is the length to aim for, told and never refused. */
export function marketingProse(aim: number) {
  return z.string().trim().min(1).max(MARKETING_RUNAWAY_CHARS)
    .regex(PROSE).meta({ aim });
}

/** Words one agent says to another (LEDGER 5dp): whole, with no length
 * to aim for. */
export function marketingWhole() {
  return z.string().trim().min(1).max(MARKETING_RUNAWAY_CHARS)
    .regex(PROSE)
    .describe("in full: what, where, what it must become");
}

/** A percentage from 0 to 100. */
export const MarketingPercent = z.number().min(0).max(100);

/** How a fact is known: the packs' S, O and A labels. */
export const MarketingEvidence = z.enum(["stated", "observed", "assumed"]);

/** What a measured value counts, so a reader never guesses the unit. */
export const MarketingUnit = z.enum([
  "count", "percent", "ratio", "days", "hours", "stars", "aed",
  "minutes", "seconds", "milliseconds", "kilobytes", "weeks", "months",
  "points",
]);
export type MarketingUnit = z.infer<typeof MarketingUnit>;

/** A measured value: `percent` is 0 to 100, `ratio` a multiple (2.58). */
export const MarketingMeasure = z.strictObject({
  value: z.number(),
  unit: MarketingUnit,
}).refine((m) => m.unit !== "percent" || (m.value >= 0 && m.value <= 100),
  { message: "a percent is from 0 to 100", path: ["value"] });
export type MarketingMeasure = z.infer<typeof MarketingMeasure>;


/** A whole, non-negative count: `{ value, unit: "count" }`. */
export const MarketingCount = z.strictObject({
  value: z.number().int().min(0),
  unit: z.literal("count"),
});
export type MarketingCount = z.infer<typeof MarketingCount>;

/** A day of the week, lower case. */
export const MarketingWeekday = z.enum([
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday",
  "sunday",
]);
export type MarketingWeekday = z.infer<typeof MarketingWeekday>;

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

/** A calendar month, YYYY-MM. Only for what is reported by calendar
 * month (a report, a calendar page); never a plan, order or price. */
export const MarketingCalendarMonth = z.string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/);

/** The period a plan covers (LEDGER 4nr): the client chooses its
 * start and its length in days, so its key is `YYYY-MM-DD-<days>d`,
 * "2026-12-20-45d". A calendar month is not a period. */
export const MarketingPeriod = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}-[1-9]\d{0,2}d$/)
  .refine((v) => IsoDate.safeParse(v.slice(0, 10)).success
    && Number(v.slice(11, -1)) <= 366,
  { message: "a period is a real start date and 1 to 366 days" });
/** An ISO week, YYYY-Www. */
export const MarketingWeek = z.string()
  .regex(/^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$/);

/** A time of day in the Gulf, HH:MM. */
export const MarketingClock = z.string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/);

/** A Gulf date and time, YYYY-MM-DD HH:MM. */
export const MarketingGulfTime = z.string()
  .regex(/^\d{4}-\d{2}-\d{2} ([01]\d|2[0-3]):[0-5]\d$/)
  .refine((v) => IsoDate.safeParse(v.slice(0, 10)).success,
    { message: "the date is not a calendar date" });

/** A table of a template: an array of strict rows, columns are keys. */
export function marketingTable<R extends z.ZodType>(
  row: R, bounds: { min?: number; max?: number } = {},
) {
  let t = z.array(row);
  if (bounds.min !== undefined) t = t.min(bounds.min);
  // bound: rule: the reason is written where the caller sets it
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

/** A cell or field the template lets a row skip: value, or why not. */
export function marketingOrNotApplicable<T extends z.ZodType>(schema: T) {
  return z.union([schema, z.strictObject({ notApplicable: text(1, 300) })]);
}

/** A field the client may not have yet: the value, or how it is found. */
export function marketingKnown<T extends z.ZodType>(schema: T) {
  return z.union([schema, z.strictObject({ notKnown: text(1, 300) })]);
}

/** What a new client may not know yet: what would make it known, and
 * who is asked. Never read as zero: see `marketingKnownValue`. */
export const MarketingNotKnown = z.strictObject({
  notKnown: text(1, 300),
  askedOf: text(1, 160),
});
export type MarketingNotKnown = z.infer<typeof MarketingNotKnown>;

/** A number or fact asked of a new client: the value, or "not known"
 * with what would make it known and who is asked. */
export function marketingKnownAsked<T extends z.ZodType>(schema: T) {
  return z.union([schema, MarketingNotKnown]);
}

/** A value the agency assumed because the client has not given one:
 * graded `assumed`, with its basis and a dated source (for example a
 * benchmark of a pack). It is never the client's word. */
export function marketingAssumed<T extends z.ZodType>(schema: T) {
  return z.strictObject({
    assumed: schema,
    basis: text(1, 300),
    source: text(1, 200),
    date: IsoDate,
  });
}
export type MarketingAssumedMark = { basis: string; source: string;
  date: string };

/** A goal, target, date or budget field: the client's value, "not
 * known", or an assumed value that the client is to confirm. */
export function marketingKnownAskedAssumed<T extends z.ZodType>(
  schema: T) {
  return z.union([schema, MarketingNotKnown, marketingAssumed(schema)]);
}

/** The value of a field that may be not known, or `undefined`: a
 * missing value is never a zero, and an assumed value is never read
 * as the client's, so a reader branches on this. */
export function marketingKnownValue<T>(
  v: T | MarketingNotKnown | { assumed: unknown }): T | undefined {
  return typeof v === "object" && v !== null
    && ("notKnown" in v || "assumed" in v) ? undefined : (v as T);
}

/** The value of a figure that may be assumed or not known: the number
 * itself, the assumed number (never the client's word: the host marks
 * the document provisional), or `undefined` when it is not known. */
export function marketingFigureValue<T>(
  v: T | MarketingNotKnown | { assumed: T }): T | undefined {
  if (typeof v !== "object" || v === null) return v;
  if ("notKnown" in v) return undefined;
  if ("assumed" in v && "basis" in v) return (v as { assumed: T }).assumed;
  return v as T;
}

/** A measured value whose unit MarketingUnit lacks, or the same
 * assumed (with its basis) or not known (with who gives it). */
export const MarketingLooseMeasure = marketingKnownAskedAssumed(
  z.strictObject({ value: z.number(), unit: text(1, 40) }));
export type MarketingLooseMeasure = z.infer<typeof MarketingLooseMeasure>;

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
