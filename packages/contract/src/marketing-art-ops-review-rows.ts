import { z } from "zod";
import { Money, text } from "./primitives";
import {
  MarketingMeasure,
  marketingKnown,
} from "./marketing-fields";
import { MarketingLooseMeasure } from "./marketing-fields-b7b";

const Day = z.number().int().min(1);
const Loose = MarketingLooseMeasure;
const Cell = marketingKnown(Loose);

/** One item of the log extract, days numbered within the period. */
export const MarketingOpsLogRow = z.strictObject({
  id: text(1, 20),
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

/** One metric row, or a metric that is not known at all. */
export const MarketingOpsMetricRow = z.union([
  z.strictObject({
    metric: MarketingOpsMetricName,
    value: Loose,
    n: z.number().int().min(0),
    median: Cell,
    p85: Cell,
    previous: Cell,
    change: Cell,
    target: z.union([Loose, z.strictObject({ max: Loose })]),
  }),
  z.strictObject({ metric: MarketingOpsMetricName, notKnown: text(1, 300) }),
]);

/** One stage of the flow: queue, wait, cycle time and output. */
export const MarketingOpsStageRow = z.strictObject({
  stage: text(1, 60),
  queueItems: marketingKnown(z.number().int().min(0)),
  medianWaitDays: z.number().min(0),
  cycleDays: marketingKnown(z.number().min(0)),
  outputPerWeek: marketingKnown(z.number().min(0)),
});

/** One person or agent: hours, load and the decision above 80 percent. */
export const MarketingOpsLoadRow = z.strictObject({
  person: text(1, 80),
  availableHours: z.number().min(0),
  plannedHours: z.number().min(0),
  load: MarketingMeasure,
  decision: text(1, 300).optional(),
});

/** One error group: severity 1 to 4, its cause and the count. */
export const MarketingOpsErrorRow = z.strictObject({
  severity: z.number().int().min(1).max(4),
  cause: text(1, 200),
  count: z.number().int().min(0),
});

/** One spend line: category, client, AED and the budget. */
export const MarketingOpsSpendRow = z.strictObject({
  category: text(1, 120),
  client: text(1, 120),
  spend: Money,
  budget: marketingKnown(Money),
});

/** One change reviewed: before and after on its metric, the verdict. */
export const MarketingOpsChangeRow = z.strictObject({
  change: text(1, 300),
  metric: text(1, 120),
  before: Loose,
  after: Loose,
  verdict: z.enum(["kept", "adapted", "undone"]),
});
