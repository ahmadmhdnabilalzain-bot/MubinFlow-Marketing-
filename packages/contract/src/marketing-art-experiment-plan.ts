import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingOwner,
  MarketingPercent,
  MarketingRef,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingAgentId } from "./marketing-org";
import { boundedText } from "./marketing-bounds";

const Test = marketingSection({
  id: boundedText(1, 20, "id"),
  name: text(1, 160),
  owner: MarketingOwner,
  plannedStart: IsoDate,
  plannedEnd: IsoDate,
  linkedFinding: z.strictObject({
    id: boundedText(1, 20, "id"),
    grade: z.enum(["A", "B", "C"]),
    evidence: text(1, 400),
  }),
});

const Hypothesis = marketingSection({
  statement: z.strictObject({
    evidence: marketingProse(1200),
    change: marketingProse(800),
    segment: text(1, 200),
    metric: text(1, 200),
    expectedChangePercent: MarketingPercent,
    mechanism: marketingProse(800),
  }),
  whySize: marketingProse(600),
  worth: z.strictObject({
    perWeek: Money,
    basis: marketingProse(600),
  }),
});

const Hold = z.strictObject({
  agent: MarketingAgentId,
  hold: marketingProse(600),
  from: IsoDate,
  to: IsoDate,
});

const Design = marketingSection({
  variants: marketingProse(800),
  unchanged: marketingProse(600),
  unit: z.enum(["visitor", "session", "user"]),
  whyThisUnit: text(1, 300),
  trafficIncluded: marketingProse(600),
  trafficExcluded: marketingProse(600),
  split: z.strictObject({
    percents: z.array(MarketingPercent).min(2),
    reason: text(1, 300).optional(),
  }),
  tool: z.strictObject({
    method: z.enum(["client-side", "server-side", "redirect"]),
    detail: marketingProse(600),
  }),
  holds: marketingTable(Hold),
});

const Guardrail = z.strictObject({
  metric: text(1, 160),
  harmThreshold: text(1, 200),
});

const Metrics = marketingSection({
  primary: z.strictObject({
    metric: text(1, 300),
    event: text(1, 60),
    plan: MarketingRef,
  }),
  guardrails: marketingTable(Guardrail, { min: 2 }),
  secondary: z.array(text(1, 160)).min(1),
});

const Sample = marketingSection({
  baseline: z.strictObject({
    ratePercent: MarketingPercent,
    window: text(1, 200),
    source: MarketingRef,
  }),
  minimumDetectableEffect: z.strictObject({
    relativePercent: MarketingPercent,
    targetRatePercent: MarketingPercent,
    why: text(1, 300),
  }),
  significance: z.strictObject({
    levelPercent: MarketingPercent,
    powerPercent: MarketingPercent,
    sides: z.enum(["one-sided", "two-sided"]),
  }),
  samplePerVariant: z.strictObject({
    count: z.number().int().min(1),
    arithmetic: marketingProse(800),
  }),
  traffic: z.strictObject({
    eligiblePerWeek: z.number().int().min(1),
    weeks: z.number().int().min(2),
    arithmetic: marketingProse(1000),
  }),
  feasibility: z.strictObject({
    route: z.enum(["run", "bigger-change", "low-traffic-route"]),
    note: marketingProse(600),
  }),
});

const Rules = marketingSection({
  stoppingRule: marketingProse(600),
  noPeeking: marketingProse(600),
  sampleRatioCheck: z.strictObject({
    by: MarketingOwner,
    rule: marketingProse(800),
  }),
  outcomes: marketingProse(1000),
  segmentsRead: marketingProse(400),
  calendar: marketingProse(400),
});

const Qa = marketingSection({
  variantChecked: marketingProse(600),
  eventsFire: marketingProse(600),
  consent: marketingProse(600),
});

const ReadOut = marketingSection({
  result: marketingKnown(marketingProse(800)),
  decision: marketingKnown(marketingProse(800)),
  learning: marketingKnown(marketingProse(400)),
});

/** The body of the test plan, one key per template section. */
export const MarketingExperimentPlanBody = z.strictObject({
  test: Test,
  hypothesis: Hypothesis,
  design: Design,
  metrics: Metrics,
  sampleAndDuration: Sample,
  decisionRules: Rules,
  qualityAssurance: Qa,
  readOut: ReadOut,
}).superRefine((b, ctx) => {
  const { design, sampleAndDuration: s } = b;
  const share = Math.min(...design.split.percents) / 100;
  const need = Math.ceil(
    s.samplePerVariant.count / (s.traffic.eligiblePerWeek * share));
  if (s.traffic.weeks < need) {
    ctx.addIssue({
      code: "custom",
      path: ["sampleAndDuration", "traffic", "weeks"],
      message: `${need} weeks are needed, rounded up`,
    });
  }
});
export type MarketingExperimentPlanBody =
  z.infer<typeof MarketingExperimentPlanBody>;

/** The whole test plan: frame and body. */
export const MarketingExperimentPlan =
  marketingArtifact("experiment-plan", MarketingExperimentPlanBody);
export type MarketingExperimentPlan =
  z.infer<typeof MarketingExperimentPlan>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_EXPERIMENT_PLAN_SECTIONS = {
  "Test": "test",
  "Hypothesis": "hypothesis",
  "Design": "design",
  "Metrics": "metrics",
  "Sample and duration": "sampleAndDuration",
  "Decision rules": "decisionRules",
  "Quality assurance": "qualityAssurance",
  "Read-out": "readOut",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_EXPERIMENT_PLAN_HEADER = [] as const;
