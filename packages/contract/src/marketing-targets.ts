// The growth targets of a client: the machine's record, the rows the
// measurement plan and each tier of the recommendation show, and the
// published figures a projection may lean on. A target is a range with
// its basis, stated as a target; a guarantee is never written.
import { z } from "zod";
import { IsoDate, Timestamp, text } from "./primitives";
import { MarketingPeriod, MarketingUnit, marketingProse } from
  "./marketing-fields";
import { marketingNoPromise } from "./marketing-assessment";
import { MarketingPlatformId, MarketingClientId } from
  "./marketing-product-ids";

/** What a row says when the client has no reading yet. */
export const MARKETING_NO_READING =
  "no reading yet: the first reading is the baseline";

/** What a row says where an input has no source. */
export const MARKETING_NO_BASIS = "no basis yet";

const Figure = z.number().finite().min(0);

/** A figure at 30, 60 and 90 days. */
export const MarketingTargetSteps = z.strictObject({
  d30: Figure, d60: Figure, d90: Figure,
});
export type MarketingTargetSteps = z.infer<typeof MarketingTargetSteps>;

const Baseline = z.union([
  z.strictObject({
    value: Figure,
    spanDays: z.union([z.literal(28), z.literal(90)]),
    reading: text(1, 200),
  }),
  z.strictObject({ noReading: z.literal(MARKETING_NO_READING) }),
]);

const Part = z.strictObject({ low: MarketingTargetSteps,
  high: MarketingTargetSteps });

const STEPS = ["d30", "d60", "d90"] as const;

const Row = z.strictObject({
  measure: text(1, 80),
  platform: MarketingPlatformId,
  unit: MarketingUnit,
  baseline: Baseline,
  low: MarketingTargetSteps,
  high: MarketingTargetSteps,
  paidPart: Part.optional(),
  unpaidPart: Part.optional(),
  basis: marketingNoPromise(1500),
  readBy: text(1, 160),
});

const near = (a: number, b: number) =>
  Math.abs(a - b) <= Math.max(1, Math.abs(b) * 0.01);

/** One target row: refused without a basis, where `low` is above
 * `high`, where its words promise, or where its parts do not add up. */
export const MarketingTargetRow = Row.superRefine((r, ctx) => {
  const bad = (path: (string | number)[], message: string) =>
    ctx.addIssue({ code: "custom", path, message });
  for (const s of STEPS) {
    if (r.low[s] > r.high[s]) bad(["low", s], "low is above high");
  }
  if ((r.paidPart === undefined) !== (r.unpaidPart === undefined)) {
    bad(["paidPart"], "a measure with both parts shows both");
  }
  if (r.paidPart && r.unpaidPart) {
    for (const s of STEPS) {
      for (const k of ["low", "high"] as const) {
        if (!near(r.paidPart[k][s] + r.unpaidPart[k][s], r[k][s])) {
          bad([k, s], "the two parts do not add up to the whole");
        }
      }
    }
  }
});
export type MarketingTargetRow = z.infer<typeof MarketingTargetRow>;

/** A measure the engine could not project: no number is written. */
export const MarketingTargetOpen = z.strictObject({
  measure: text(1, 80),
  platform: MarketingPlatformId,
  says: z.literal(MARKETING_NO_BASIS),
  missing: marketingProse(300),
});
export type MarketingTargetOpen = z.infer<typeof MarketingTargetOpen>;

/** The arithmetic of a row: its formula and every input with its
 * source. Kept with the record; the documents do not show it. */
export const MarketingTargetWorking = z.strictObject({
  measure: text(1, 80),
  platform: MarketingPlatformId,
  formula: text(1, 600),
  inputs: z.array(z.strictObject({ name: text(1, 120), low: z.number(),
    high: z.number(), source: text(1, 400) })).max(40),
});
export type MarketingTargetWorking =
  z.infer<typeof MarketingTargetWorking>;

/** What one tier of the recommendation aims at. */
export const MarketingTierTargets = z.strictObject({
  tier: z.enum(["lean", "standard", "ambitious"]),
  rows: z.array(MarketingTargetRow),
  noBasisYet: z.array(MarketingTargetOpen),
  workings: z.array(MarketingTargetWorking).max(20).optional(),
}).superRefine((t, ctx) => {
  const seen = new Set<string>();
  t.rows.forEach((r, i) => {
    const k = `${r.measure}/${r.platform}`;
    if (seen.has(k)) {
      ctx.addIssue({ code: "custom", path: ["rows", i, "measure"],
        message: "one row for each measure and platform" });
    }
    seen.add(k);
  });
});
export type MarketingTierTargets = z.infer<typeof MarketingTierTargets>;

/** The targets of a client for a period, one set of rows for each tier,
 * and which tier the client chose. The machine's record: the
 * measurement plan and the recommendation show the same rows. Key: the
 * period. */
export const MarketingGrowthTargets = z.strictObject({
  client: MarketingClientId,
  period: MarketingPeriod,
  version: z.number().int().min(1),
  startsOn: IsoDate,
  tiers: z.array(MarketingTierTargets).min(1).max(3),
  chosen: z.enum(["lean", "standard", "ambitious"]).optional(),
  computedAt: Timestamp,
}).superRefine((g, ctx) => {
  const names = g.tiers.map((t) => t.tier);
  if (new Set(names).size !== names.length) {
    ctx.addIssue({ code: "custom", path: ["tiers"],
      message: "one set of rows for each tier" });
  }
  if (g.chosen !== undefined && !names.includes(g.chosen)) {
    ctx.addIssue({ code: "custom", path: ["chosen"],
      message: "the chosen tier has no rows" });
  }
});
export type MarketingGrowthTargets = z.infer<typeof MarketingGrowthTargets>;

const Published = z.strictObject({
  measure: text(1, 80),
  platform: MarketingPlatformId,
  low: Figure,
  high: Figure,
  unit: MarketingUnit,
  address: z.url(),
  readOn: IsoDate,
  validDays: z.number().int().min(1),
  note: text(1, 300).optional(),
}).refine((p) => p.low <= p.high, { message: "low is above high",
  path: ["low"] });

/** Published figures a projection may lean on (for example what a
 * thousand people reached costs). Operator data that goes stale like a
 * price table: a figure older than its `validDays` is not used. Key:
 * the version. */
export const MarketingPublishedFigures = z.strictObject({
  version: z.number().int().min(1),
  updatedOn: IsoDate,
  rows: z.array(Published),
});
export type MarketingPublishedFigures =
  z.infer<typeof MarketingPublishedFigures>;

const canon = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(canon)
    : v && typeof v === "object"
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) =>
        a < b ? -1 : a > b ? 1 : 0).map(([k, x]) => [k, canon(x)]))
      : v;

/** Whether two sets of rows are the same rows, key order aside. */
export const marketingTargetRowsEqual = (a: unknown, b: unknown) =>
  JSON.stringify(canon(a)) === JSON.stringify(canon(b));
