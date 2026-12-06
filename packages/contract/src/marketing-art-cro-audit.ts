import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingOwner,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingScore } from "./marketing-fields-b6b";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingAgentId, MarketingArtifactId } from "./marketing-org";

const Scope = marketingSection({
  business: text(1, 300),
  model: z.enum(["lead", "e-commerce", "booking"]),
  pageOrFunnel: marketingProse(600),
  macroConversion: z.strictObject({
    outcome: text(1, 300),
    valueAed: Money,
  }),
  dataWindow: z.strictObject({ from: IsoDate, to: IsoDate }),
  inputsUsed: marketingProse(800),
});

const Verdict = marketingSection({
  diagnosis: marketingProse(800),
  topThreeChanges: marketingTable(z.strictObject({
    change: text(1, 300),
    owners: z.array(MarketingAgentId).min(1),
  }), { min: 3, max: 3 }),
  cannotJudgeYet: marketingProse(800),
  testFeasible: z.strictObject({
    feasible: z.boolean(),
    arithmetic: marketingProse(1000),
  }),
  costOfDoingNothing: marketingProse(1500),
});

const Measurement = marketingSection({
  tracked: z.array(text(1, 200)).min(1),
  notTracked: marketingTable(z.strictObject({
    item: text(1, 300),
    fix: text(1, 300),
    owner: MarketingOwner,
  })),
  dataQualityChecks: marketingProse(800),
});

const Funnel = marketingSection({
  steps: marketingTable(z.strictObject({
    step: text(1, 120),
    visitors: z.number().int().min(0),
    stepRate: MarketingMeasure,
    device: text(1, 120),
    source: text(1, 120),
  }), { min: 1 }),
  biggestDrop: z.strictObject({
    step: text(1, 300),
    segment: text(1, 300),
  }),
  reliability: marketingProse(800),
});

const Finding = z.strictObject({
  id: text(1, 20),
  problem: text(1, 300),
  evidence: marketingTable(z.strictObject({
    grade: z.enum(["A", "B", "C"]),
    detail: marketingProse(600),
  }), { min: 1 }),
  recommendation: marketingProse(800),
  impact: MarketingScore,
  confidence: MarketingScore,
  cost: MarketingScore,
  scoreReason: marketingProse(600),
  owners: z.array(MarketingAgentId).min(1),
  handedOver: MarketingArtifactId,
});

const Check = z.enum([
  "arabic-version", "right-to-left-layout", "language-switch",
  "phone-formats", "whatsapp", "payment-methods", "vat-display",
  "local-trust-signals",
]);

const Plan = marketingSection({
  fixNow: z.strictObject({
    list: marketingProse(600),
    whySafe: marketingProse(600),
  }),
  tests: z.array(text(1, 20)),
  researchStillNeeded: marketingTable(z.strictObject({
    method: text(1, 200),
    sample: text(1, 120),
    effortDays: marketingKnown(z.number().min(0)),
  })),
  next30Days: marketingTable(z.strictObject({
    fromWeek: z.number().int().min(1).max(5),
    toWeek: z.number().int().min(1).max(5),
    work: marketingProse(600),
  }), { min: 1 }),
  measure: z.strictObject({
    metrics: text(1, 300),
    window: text(1, 300),
    control: text(1, 300),
    stopCondition: marketingProse(600),
  }),
});

/** The body of the conversion audit, one key per template section. */
export const MarketingCroAuditBody = z.strictObject({
  scope: Scope,
  verdict: Verdict,
  measurementState: Measurement,
  funnelNumbers: Funnel,
  findings: marketingTable(Finding, { min: 1 }),
  whatWorks: marketingTable(z.strictObject({
    element: text(1, 200),
    evidence: text(1, 300),
  }), { min: 1 }),
  uaeAndBilingualChecks: marketingTable(z.strictObject({
    check: Check,
    result: z.enum(["pass", "fail"]),
    reason: text(1, 300),
  }), { min: 1 }),
  plan: Plan,
}).superRefine((b, ctx) => {
  const w = b.scope.dataWindow;
  if (w.to < w.from) {
    ctx.addIssue({
      code: "custom",
      path: ["scope", "dataWindow", "to"],
      message: "the data window ends after it starts",
    });
  }
});
export type MarketingCroAuditBody = z.infer<typeof MarketingCroAuditBody>;

/** The whole conversion audit: frame and body. */
export const MarketingCroAudit =
  marketingArtifact("cro-audit", MarketingCroAuditBody);
export type MarketingCroAudit = z.infer<typeof MarketingCroAudit>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_CRO_AUDIT_SECTIONS = {
  "Scope": "scope",
  "Verdict": "verdict",
  "Measurement state": "measurementState",
  "Funnel numbers": "funnelNumbers",
  "Findings": "findings",
  "What works": "whatWorks",
  "UAE and bilingual checks": "uaeAndBilingualChecks",
  "Plan": "plan",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_CRO_AUDIT_HEADER = [] as const;
