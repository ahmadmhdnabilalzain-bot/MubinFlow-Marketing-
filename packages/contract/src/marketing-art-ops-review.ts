import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingOwner,
  marketingKnown,
  marketingOptionalSection,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingLooseMeasure } from "./marketing-fields-b7b";
import { marketingArtifact } from "./marketing-envelope";
import {
  MarketingOpsChangeRow,
  MarketingOpsErrorRow,
  MarketingOpsLoadRow,
  MarketingOpsLogRow,
  MarketingOpsMetricRow,
  MarketingOpsSpendRow,
  MarketingOpsStageRow,
} from "./marketing-art-ops-review-rows";

const Action = z.strictObject({
  action: marketingProse(800),
  owner: MarketingOwner,
  metric: marketingKnown(text(1, 300)),
  baseline: marketingKnown(MarketingLooseMeasure),
  date: marketingKnown(IsoDate),
  rung: z.number().int().min(1).max(4),
});

const LogAndMethod = marketingSection({
  periodStart: IsoDate,
  periodEnd: IsoDate,
  workingDays: z.number().int().min(1),
  itemCount: z.number().int().min(0),
  missingLogDays: z.number().int().min(0),
  log: marketingTable(MarketingOpsLogRow),
  formulas: marketingProse(1500),
}).superRefine((s, ctx) => {
  if (s.periodEnd < s.periodStart) {
    ctx.addIssue({ code: "custom", path: ["periodEnd"],
      message: "the period ends after it starts" });
  }
});

const Workload = marketingSection({
  rows: marketingTable(MarketingOpsLoadRow, { min: 1 }),
  decidedBy: text(1, 200),
}).superRefine((s, ctx) => {
  s.rows.forEach((r, i) => {
    if (r.load.value > 80 && !r.decision) {
      ctx.addIssue({ code: "custom", path: ["rows", i, "decision"],
        message: "a load above 80 percent has its decision" });
    }
  });
});

/** The body of the operations review, one key per template section. */
export const MarketingOpsReviewBody = z.strictObject({
  summary: marketingSection({
    flow: marketingProse(400),
    load: marketingProse(400),
    quality: marketingProse(400),
    cost: marketingProse(400),
    risk: marketingProse(400),
    decisionNeeded: marketingProse(400),
  }),
  logAndMethod: LogAndMethod,
  metrics: marketingTable(MarketingOpsMetricRow, { min: 1 }),
  whereWorkWaits: marketingSection({
    stages: marketingTable(MarketingOpsStageRow, { min: 1 }),
    constraint: marketingProse(600),
    evidence: marketingProse(1200),
  }),
  workloadAndCapacity: Workload,
  qualityAndCost: marketingSection({
    errors: marketingTable(MarketingOpsErrorRow),
    escapeRate: MarketingMeasure,
    spend: marketingTable(MarketingOpsSpendRow),
    margins: marketingTable(z.strictObject({
      client: text(1, 120),
      margin: marketingKnown(MarketingMeasure),
    })),
    priceListDate: marketingKnown(IsoDate),
    driversAndLevers: marketingProse(800),
  }),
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
  "Changes reviewed": "changesReviewed",
  "Actions": "actions",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_OPS_REVIEW_HEADER = [] as const;
