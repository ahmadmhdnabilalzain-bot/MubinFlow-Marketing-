import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingLooseMeasure,
  MarketingMeasure,
  MarketingOwner,
  marketingKnown,
} from "./marketing-fields";
import { boundedText } from "./marketing-bounds";

/** A metric cell: a measure, or a loose one for a count per week. */
export const MarketingOpsCell = z.union([
  MarketingMeasure, MarketingLooseMeasure,
]);

const Day = z.union([z.number().int().min(1), IsoDate]);

/** One item of the log extract: a working-day number or a date. */
export const MarketingOpsLogRow = z.strictObject({
  id: boundedText(1, 20, "id"),
  type: text(1, 40),
  created: Day,
  started: Day,
  reviewIn: Day,
  done: Day,
  rework: z.union([z.literal(0), z.literal(1)]),
  touchDays: z.number().min(0),
});

/** The nine metrics the template lists. */
export const MarketingOpsMetricName = z.enum([
  "lead-time", "cycle-time", "throughput-per-week", "wip",
  "flow-efficiency", "first-pass-yield", "rework-rate",
  "release-queue-age", "agent-run-success",
]);

/** One metric row; a dash is `null` where the template allows one. */
export const MarketingOpsMetricRow = z.strictObject({
  metric: MarketingOpsMetricName,
  value: marketingKnown(MarketingOpsCell),
  n: z.number().int().min(0),
  median: MarketingOpsCell.nullable(),
  p85: MarketingOpsCell.nullable(),
  previous: MarketingOpsCell.nullable(),
  change: MarketingOpsCell.nullable(),
  target: MarketingOpsCell,
});

/** One span of lead time: its days, share, median, mean and items. */
export const MarketingOpsSpanRow = z.strictObject({
  span: z.enum(["waiting-to-start", "production", "review-and-rework"]),
  totalDays: z.number().min(0),
  share: MarketingMeasure,
  medianDays: z.number().min(0),
  meanDays: z.number().min(0),
  itemsAtEnd: z.number().int().min(0),
});

/** One person or agent: weekly hours, load, decision and who decides. */
export const MarketingOpsLoadRow = z.strictObject({
  person: text(1, 80),
  availableHours: z.number().min(0),
  plannedHours: z.number().min(0),
  load: MarketingMeasure,
  decision: text(1, 300),
  decidedBy: MarketingOwner,
});

/** One error group: severity 1 to 4, its cause and the count. */
export const MarketingOpsErrorRow = z.strictObject({
  severity: z.number().int().min(1).max(4),
  cause: text(1, 200),
  count: z.number().int().min(0),
});

/** One spend line: category, AED spent, AED budget, share of budget. */
export const MarketingOpsSpendRow = z.strictObject({
  category: text(1, 120),
  spend: Money,
  budget: Money,
  share: MarketingMeasure,
});

/** One change reviewed: before and after on its metric, the verdict. */
export const MarketingOpsChangeRow = z.strictObject({
  change: text(1, 300),
  metricBefore: MarketingOpsCell,
  metricAfter: MarketingOpsCell,
  verdict: z.enum(["kept", "adapted", "undone"]),
});

/** One thing that changed without a signed order: who owns it, and the
 * `request-routing` that prices it or the reason there is none. */
export const MarketingOpsPromiseRow = z.strictObject({
  change: text(1, 300),
  owner: MarketingOwner,
  route: z.union([
    z.strictObject({ requestRouting: text(1, 40) }),
    z.strictObject({ reason: text(1, 300) }),
  ]),
});
