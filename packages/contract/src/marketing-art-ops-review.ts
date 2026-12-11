import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingMeasure,
  marketingKnown,
  marketingOptionalSection,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingAgentId } from "./marketing-org";
import { marketingArtifact } from "./marketing-envelope";
import {
  MarketingOpsCell,
  MarketingOpsChangeRow,
  MarketingOpsErrorRow,
  MarketingOpsLoadRow,
  MarketingOpsLogRow,
  MarketingOpsMetricName,
  MarketingOpsMetricRow,
  MarketingOpsPromiseRow,
  MarketingOpsSpanRow,
  MarketingOpsSpendRow,
} from "./marketing-art-ops-review-rows";

const Action = z.strictObject({
  action: marketingProse(400),
  owner: MarketingAgentId,
  metric: text(1, 200),
  baseline: MarketingOpsCell,
  target: MarketingOpsCell,
  date: IsoDate,
  rung: z.number().int().min(1).max(4),
});

const LogAndMethod = marketingSection({
  periodStart: IsoDate,
  periodEnd: IsoDate,
  workingDays: z.number().int().min(1),
  itemCount: z.number().int().min(0),
  missingLogDays: z.array(text(1, 40)),
  otherMaterialUsed: marketingProse(400),
  log: marketingTable(MarketingOpsLogRow),
  formulas: marketingProse(1500),
  workings: marketingSection({
    metricLines: marketingTable(z.strictObject({
      metric: MarketingOpsMetricName,
      arithmetic: marketingKnown(marketingProse(500)),
    }), { min: 9, max: 9 }),
    littlesLaw: marketingSection({
      itemsInSystem: z.number(),
      throughputTimesLeadTime: z.number(),
      comparison: marketingProse(800),
    }),
  }),
}).superRefine((s, ctx) => {
  const seen = new Set<string>();
  s.workings.metricLines.forEach((l, i) => {
    if (seen.has(l.metric)) {
      ctx.addIssue({ code: "custom",
        path: ["workings", "metricLines", i, "metric"],
        message: "one working line for each metric" });
    }
    seen.add(l.metric);
  });
  if (s.periodEnd < s.periodStart) {
    ctx.addIssue({ code: "custom", path: ["periodEnd"],
      message: "the period ends after it starts" });
  }
});

const Metrics = marketingSection({
  rows: marketingTable(MarketingOpsMetricRow, { min: 1 }),
  firstReview: z.boolean(),
}).superRefine((m, ctx) => {
  m.rows.forEach((r, i) => {
    const dash = r.previous === null || r.change === null;
    if (dash && !m.firstReview) {
      ctx.addIssue({ code: "custom", path: ["rows", i, "previous"],
        message: "a dash for the previous period is for a first review" });
    }
  });
});

const Workload = marketingSection({
  rows: marketingTable(MarketingOpsLoadRow, { min: 1 }),
  nextFourWeeks: marketingSection({
    overrunRatio: z.number().min(0),
    source: marketingProse(400),
  }),
}).superRefine((s, ctx) => {
  s.rows.forEach((r, i) => {
    if (r.load.value > 80 && r.decision.trim().toLowerCase() === "hold") {
      ctx.addIssue({ code: "custom", path: ["rows", i, "decision"],
        message: "a load above 80 percent has a decision other than hold" });
    }
  });
});

const QualityAndCost = marketingSection({
  errors: marketingTable(MarketingOpsErrorRow),
  escapeRate: MarketingMeasure,
  spend: marketingTable(MarketingOpsSpendRow),
  marginPerClient: marketingKnown(marketingTable(z.strictObject({
    client: text(1, 120),
    margin: MarketingMeasure,
  }), { min: 1 })),
  priceListDate: marketingOrNotApplicable(IsoDate),
  drivers: marketingProse(800),
  levers: marketingProse(800),
});

/** The monthly promise review: three lines, none of them empty. */
const PromiseReview = marketingSection({
  sold: marketingProse(600),
  measured: marketingProse(600),
  changedWithoutOrder: z.union([
    marketingTable(MarketingOpsPromiseRow, { min: 1 }),
    z.strictObject({ none: text(1, 300) }),
  ]),
});

/** The body of the operations review, one key per template section. */
export const MarketingOpsReviewBody = z.strictObject({
  summary: marketingSection({
    flow: marketingProse(400),
    load: marketingProse(400),
    quality: marketingProse(400),
    cost: marketingProse(400),
    risk: marketingProse(400),
    decisionNeeded: marketingProse(500),
  }),
  logAndMethod: LogAndMethod,
  metrics: Metrics,
  whereWorkWaits: marketingSection({
    spans: marketingTable(MarketingOpsSpanRow, { min: 3, max: 3 }),
    constraint: marketingProse(1500),
  }),
  workloadAndCapacity: Workload,
  qualityAndCost: QualityAndCost,
  promiseReview: PromiseReview,
  changesReviewed: marketingOptionalSection({
    changes: marketingTable(MarketingOpsChangeRow, { min: 1 }),
  }),
  actions: marketingTable(Action, { min: 1, max: 3 }),
});
export type MarketingOpsReviewBody = z.infer<typeof MarketingOpsReviewBody>;

/** The whole operations review: frame and body. */
export const MarketingOpsReview =
  marketingArtifact("ops-review", MarketingOpsReviewBody);
export type MarketingOpsReview = z.infer<typeof MarketingOpsReview>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_OPS_REVIEW_SECTIONS = {
  "Summary": "summary",
  "Log and method": "logAndMethod",
  "Metrics": "metrics",
  "Where work waits": "whereWorkWaits",
  "Workload and capacity": "workloadAndCapacity",
  "Quality and cost": "qualityAndCost",
  "Promise review": "promiseReview",
  "Changes reviewed": "changesReviewed",
  "Actions": "actions",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_OPS_REVIEW_HEADER = [] as const;
