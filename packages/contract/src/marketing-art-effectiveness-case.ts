import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingOwner,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const ChallengeAndObjectives = marketingSection({
  businessSituation: marketingProse(600),
  challenge: text(1, 300),
  objectives: marketingTable(z.strictObject({
    measure: text(1, 120),
    baseline: MarketingMeasure,
    target: MarketingMeasure,
    date: IsoDate,
    plannedIn: text(1, 200),
  }), { min: 1 }),
  whyAmbitious: marketingProse(400),
});

const InsightAndStrategy = marketingSection({
  audience: marketingProse(500),
  insight: z.strictObject({
    what: marketingProse(500),
    evidence: text(1, 200),
  }),
  strategy: z.strictObject({
    choice: marketingProse(500),
    rejected: marketingProse(400),
  }),
  channelRoles: marketingTable(z.strictObject({
    channel: text(1, 120),
    role: text(1, 200),
    budget: Money,
  }), { min: 1 }),
});

const IdeaAndExecution = marketingSection({
  idea: text(1, 200),
  execution: marketingTable(z.strictObject({
    phase: text(1, 120),
    creativeAndMedia: text(1, 300),
    timing: text(1, 120),
    spend: Money,
  }), { min: 1 }),
  whyThisPath: marketingProse(400),
  changes: marketingTable(z.strictObject({
    change: text(1, 300),
    trigger: text(1, 300),
  })),
});

const Results = marketingSection({
  baseline: z.strictObject({
    level: MarketingMeasure,
    period: text(1, 200),
    method: text(1, 300),
    seasonalComparison: marketingProse(400),
  }),
  againstObjectives: marketingTable(z.strictObject({
    objective: text(1, 120),
    baseline: MarketingMeasure,
    target: MarketingMeasure,
    actual: MarketingMeasure,
    gap: MarketingMeasure,
  }), { min: 1 }),
  method: marketingProse(600),
  businessResult: z.strictObject({
    contribution: Money,
    costPerOutcome: Money,
    costTarget: Money,
    workCost: Money,
  }),
  otherFactors: marketingTable(z.strictObject({
    factor: text(1, 120),
    evidence: text(1, 300),
  }), { min: 3 }),
  whatDidNotWork: marketingProse(400),
});

const EvidenceAndLimits = marketingSection({
  sources: marketingTable(z.strictObject({
    figure: text(1, 200),
    source: text(1, 200),
    date: IsoDate,
    verifiedBy: MarketingOwner,
  }), { min: 1 }),
  limits: marketingProse(600),
  consent: marketingProse(400),
});

/** The body of an effectiveness case, one key per template section. */
export const MarketingEffectivenessCaseBody = z.strictObject({
  period: z.strictObject({
    from: IsoDate,
    to: IsoDate,
    resultsFrom: IsoDate,
    resultsTo: IsoDate,
  }),
  use: z.enum(["monthly report", "award entry", "pitch credential"]),
  challengeAndObjectives: ChallengeAndObjectives,
  insightAndStrategy: InsightAndStrategy,
  ideaAndExecution: IdeaAndExecution,
  results: Results,
  evidenceAndLimits: EvidenceAndLimits,
});
export type MarketingEffectivenessCaseBody =
  z.infer<typeof MarketingEffectivenessCaseBody>;

/** The whole effectiveness case: frame and body. */
export const MarketingEffectivenessCase =
  marketingArtifact("effectiveness-case", MarketingEffectivenessCaseBody);
export type MarketingEffectivenessCase =
  z.infer<typeof MarketingEffectivenessCase>;

/** Template heading -> body key (header lines are the frame). */
export const MARKETING_EFFECTIVENESS_CASE_SECTIONS = {
  "1. Challenge and objectives": "challengeAndObjectives",
  "2. Insight and strategy": "insightAndStrategy",
  "3. The idea and its execution": "ideaAndExecution",
  "4. Results": "results",
  "5. Evidence and limits": "evidenceAndLimits",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_EFFECTIVENESS_CASE_HEADER =
  ["period", "use"] as const;
