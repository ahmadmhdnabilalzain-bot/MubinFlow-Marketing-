// What the client may spend and what a month is expected to hold.
import { z } from "zod";
import { IsoDate, Money, Timestamp, text } from "./primitives";
import { MarketingPeriod } from "./marketing-fields";
import {
  MarketingClientId,
  MarketingContentKind,
  MarketingDecimal,
  MarketingUsdMicros,
} from "./marketing-product-ids";

/** The two budgets of a period: separate, and with no total. */
export const MarketingBudgets = z.strictObject({
  contentCreating: Money,
  boostingAndOthers: Money,
});
export type MarketingBudgets = z.infer<typeof MarketingBudgets>;

/** The budgets a client entered for one period. Key: client, period. */
export const MarketingPeriodBudget = z.strictObject({
  client: MarketingClientId,
  period: MarketingPeriod,
  budgets: MarketingBudgets,
  /** The days the budgets are for; none: the whole period. A client
   * who asks for one week states 7. */
  days: z.number().int().min(1).max(366).optional(),
  enteredAt: Timestamp,
  /** Set when the client's choice of a tier wrote the budget. */
  via: z.literal("tier-choice").optional(),
});
export type MarketingPeriodBudget = z.infer<typeof MarketingPeriodBudget>;

/** What a unit of length is counted in. */
export const MarketingCostUnit = z.enum([
  "piece", "second", "slide", "minute",
]);

const CostRow = z.strictObject({
  kind: MarketingContentKind,
  per: MarketingCostUnit,
  defaultLength: z.number().int().min(1),
  typicalCost: MarketingUsdMicros,
  asOf: IsoDate,
  source: text(1, 300),
});

/** What one piece of each kind typically costs to make. Key: the
 * version. */
export const MarketingCostTable = z.strictObject({
  version: z.number().int().min(1),
  updatedOn: IsoDate,
  rows: z.array(CostRow).min(1),
}).superRefine((t, ctx) => {
  const seen = new Set<string>();
  t.rows.forEach((r, i) => {
    const key = `${r.kind}/${r.per}`;
    if (seen.has(key)) {
      ctx.addIssue({ code: "custom", path: ["rows", i, "kind"],
        message: "one row for each kind and unit" });
    }
    seen.add(key);
  });
});
export type MarketingCostTable = z.infer<typeof MarketingCostTable>;

/** The default split of a budget across the ticked kinds. Key: the
 * version. */
export const MarketingDefaultMix = z.strictObject({
  version: z.number().int().min(1),
  updatedOn: IsoDate,
  weights: z.array(z.strictObject({
    kind: MarketingContentKind,
    weight: z.number().int().min(1),
  })).min(1).refine(
    (w) => new Set(w.map((x) => x.kind)).size === w.length,
    { message: "one weight for each kind" }),
});
export type MarketingDefaultMix = z.infer<typeof MarketingDefaultMix>;

const Expected = z.strictObject({
  kind: MarketingContentKind,
  count: z.number().int().min(0),
  lengthEachSeconds: z.number().int().min(1).optional(),
  estimatedCost: MarketingUsdMicros,
  price: Money,
});

/** What a month is expected to hold: always labelled an estimate.
 * Key: the client and the period. */
export const MarketingExpectation = z.strictObject({
  client: MarketingClientId,
  period: MarketingPeriod,
  label: z.literal("estimate"),
  multiplier: MarketingDecimal,
  costTableVersion: z.number().int().min(1),
  perKind: z.array(Expected),
  left: Money,
  leftOut: z.array(z.strictObject({
    kind: MarketingContentKind,
    reason: text(1, 300),
  })),
  computedAt: Timestamp,
});
export type MarketingExpectation = z.infer<typeof MarketingExpectation>;
