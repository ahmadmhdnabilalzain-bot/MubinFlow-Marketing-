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

/** The grade of craft a finished piece is made at. */
export const MarketingCraft = z.enum([
  "single-picture", "carousel", "film-one-shot", "film-multi-shot",
  "text-only",
]);
export type MarketingCraft = z.infer<typeof MarketingCraft>;

/** The parts the cost of a finished piece is built from. */
export const MARKETING_COST_PARTS = [
  "generation", "finishing", "sound", "agents", "review",
] as const;
export const MarketingCostPartId = z.enum(MARKETING_COST_PARTS);
export type MarketingCostPartId = z.infer<typeof MarketingCostPartId>;

/** What a measured part rests on: the runs it was taken from, by their
 * count, with the lowest and the highest, and where they are kept. */
const Measured = z.strictObject({
  count: z.number().int().min(1),
  lowest: MarketingUsdMicros,
  highest: MarketingUsdMicros,
  runs: text(1, 300),
}).refine((m) => m.lowest <= m.highest,
  { message: "the lowest is above the highest" });

/** One part of a cost, for one unit of its row. `micros` is null while
 * nobody has entered it: a missing part, which refuses a sizing. A
 * `price-table` part names the price page it was worked from and the
 * day it was read; a `measured` part names the runs it was taken from
 * and their count; both make an estimate. A `setting` is a figure the
 * operator entered. `fixedMicros` is the cost of a piece whatever its
 * length (a row counted per second); `redoShare` is the share of
 * attempts redone that a generation figure is priced at (0.2: one
 * attempt and a fifth of another). */
const CostPart = z.strictObject({
  part: MarketingCostPartId,
  micros: MarketingUsdMicros.nullable(),
  // `demonstration`: a figure made up to show the product. It prices
  // a sample client and never a real one.
  basis: z.enum(["price-table", "measured", "setting", "demonstration"]),
  asOf: IsoDate,
  source: text(1, 300),
  /** Generation only: the attempts the figure is priced at. */
  attempts: z.number().int().min(1).optional(),
  fixedMicros: MarketingUsdMicros.optional(),
  redoShare: z.number().min(0).max(1).optional(),
  measured: Measured.optional(),
});
export type MarketingCostPart = z.infer<typeof CostPart>;

/** The parts a price table may give: what a provider charges for. */
const FROM_TABLE = ["generation", "sound", "finishing", "review"];

/** The rules a list of parts keeps, for a row and for a kind of work. */
function partsRule(r: { typicalCost: number;
  parts: z.infer<typeof CostPart>[] }, ctx: z.RefinementCtx) {
  const bad = (path: (string | number)[], message: string) =>
    ctx.addIssue({ code: "custom", path, message });
  const ids = r.parts.map((p) => p.part);
  if (new Set(ids).size !== ids.length) {
    bad(["parts"], "one figure for each part");
  }
  r.parts.forEach((p, i) => {
    if (p.basis === "price-table" && !FROM_TABLE.includes(p.part)) {
      bad(["parts", i, "basis"], "the agents' work is measured, not read "
        + "from a price table");
    }
    if (p.basis === "measured" && (p.part !== "agents" || !p.measured)) {
      bad(["parts", i, "basis"], "only the agents' work is measured, "
        + "and it names its runs and their count");
    }
  });
  const all = r.parts.every((p) => p.micros !== null);
  const sum = r.parts.reduce((n, p) => n + (p.micros ?? 0), 0);
  if (all && r.typicalCost !== sum) {
    bad(["typicalCost"], "the cost is the sum of its parts");
  }
  if (!all && r.typicalCost !== 0) {
    bad(["typicalCost"], "a cost with a missing part is 0");
  }
}

const CostRow = z.strictObject({
  kind: MarketingContentKind,
  craft: MarketingCraft,
  per: MarketingCostUnit,
  defaultLength: z.number().int().min(1),
  /** The sum of the parts; 0 while a part is missing. */
  typicalCost: MarketingUsdMicros,
  asOf: IsoDate,
  source: text(1, 300),
  parts: z.array(CostPart).min(1),
}).superRefine(partsRule);

/** The services a client may buy apart from content. */
export const MARKETING_WORK_SERVICES = [
  "search", "website", "conversion", "email", "messaging",
] as const;
export const MarketingWorkService = z.enum(MARKETING_WORK_SERVICES);
export type MarketingWorkService = z.infer<typeof MarketingWorkService>;

/** The cost of a month of a service that makes no piece: its own
 * interfaces' cost, in the same parts. The price is the multiplier
 * times this cost. */
const WorkRow = z.strictObject({
  id: text(1, 40),
  service: MarketingWorkService,
  /** What a client reads: plain, with no model, provider or tool. */
  name: text(1, 80),
  typicalCost: MarketingUsdMicros,
  asOf: IsoDate,
  source: text(1, 300),
  parts: z.array(CostPart).min(1),
}).superRefine(partsRule);

/** The cost of a month of account work (the strategy, the calendar,
 * the creative direction, the weekly note, the monthly report, and the
 * reviews and sign-offs of each), or of the study: in the same parts.
 * The month's cost is spread over an option's lines in proportion to
 * each line's own cost; the study is priced as a line of its own. */
const UnitRow = z.strictObject({
  name: text(1, 80),
  typicalCost: MarketingUsdMicros,
  asOf: IsoDate,
  source: text(1, 300),
  parts: z.array(CostPart).min(1),
}).superRefine(partsRule);

/** What one piece of each kind typically costs to make. Key: the
 * version. */
export const MarketingCostTable = z.strictObject({
  version: z.number().int().min(1),
  updatedOn: IsoDate,
  rows: z.array(CostRow).min(1),
  /** Services that make no piece, each priced from its own cost. */
  works: z.array(WorkRow).optional(),
  /** A month of account work, spread over the pieces of an option. */
  account: UnitRow.optional(),
  /** The study, charged once and shown beside the options. */
  study: UnitRow.optional(),
}).superRefine((t, ctx) => {
  const ws = (t.works ?? []).map((w) => w.id);
  if (new Set(ws).size !== ws.length) {
    ctx.addIssue({ code: "custom", path: ["works"],
      message: "one row for each kind of work" });
  }
  const seen = new Set<string>();
  t.rows.forEach((r, i) => {
    if (seen.has(r.kind)) {
      ctx.addIssue({ code: "custom", path: ["rows", i, "kind"],
        message: "one row for each kind" });
    }
    seen.add(r.kind);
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
