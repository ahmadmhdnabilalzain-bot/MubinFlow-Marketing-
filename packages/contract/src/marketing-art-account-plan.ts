import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingQuantity,
  MarketingRef,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingRag } from "./marketing-fields-b7b";
import { MarketingAgentId } from "./marketing-org";
import { marketingArtifact } from "./marketing-envelope";

const Goal = z.strictObject({
  goal: text(1, 200),
  primary: z.boolean(),
  baseline: marketingKnown(MarketingQuantity),
  target: MarketingQuantity,
  actual: MarketingQuantity,
  status: z.enum(["ahead", "on-track", "behind"]),
});

const Score = z.strictObject({
  score: z.number().int().min(0).max(20),
  evidence: marketingProse(500),
});

const Dimension = z.enum([
  "results", "relationship", "responsiveness", "payment", "satisfaction",
]);

const Health = marketingSection({
  scores: z.strictObject({
    results: Score,
    relationship: Score,
    responsiveness: Score,
    payment: Score,
    satisfaction: Score,
  }),
  total: z.number().int().min(0).max(100),
  band: MarketingRag,
  lastTotals: marketingTable(z.strictObject({
    total: z.number().int().min(0).max(100),
    date: IsoDate,
  }), { min: 3, max: 3 }),
  weakest: Dimension,
  churnSignals: marketingTable(z.strictObject({
    signal: text(1, 200),
    date: IsoDate,
  })),
}).superRefine((h, ctx) => {
  const sum = Object.values(h.scores).reduce((a, s) => a + s.score, 0);
  if (sum !== h.total) {
    ctx.addIssue({ code: "custom", path: ["total"],
      message: `the five scores add up to ${sum}` });
  }
});

const Person = z.strictObject({
  name: text(1, 80),
  roles: z.array(z.enum([
    "economic-buyer", "day-to-day-contact", "approver", "blocker",
  ])).min(1),
  attitude: z.enum(["champion", "neutral", "sceptic"]),
  lastContact: IsoDate,
});


const Opportunity = z.strictObject({
  name: text(1, 120),
  trigger: marketingProse(400),
  goalMetricCase: marketingProse(400),
  contribution: marketingKnown(Money),
  working: marketingKnown(marketingProse(500)),
  cost: Money,
  probability: z.enum(["low", "medium", "high"]),
  raiseOn: IsoDate,
});

const AccountSummary = marketingSection({
  sector: text(1, 200),
  services: z.array(text(1, 120)).min(1),
  startDate: IsoDate,
  termMonths: z.number().int().min(1),
  fee: Money,
  mediaBudget: Money,
  renewalDate: IsoDate,
  team: z.array(MarketingAgentId).min(1),
  clientQuote: marketingProse(300),
});

const Objective = z.strictObject({
  objective: text(1, 200),
  measure: text(1, 200),
  target: MarketingQuantity,
  result: marketingKnown(MarketingQuantity),
  source: text(1, 200),
  nextQuarterChange: marketingProse(400),
});

/** One row for each objective of the last signed `roadmap-90d`. */
const QuarterlyReview = marketingSection({
  roadmap: MarketingRef,
  objectiveCount: z.number().int().min(1),
  objectives: marketingTable(Objective, { min: 1 }),
}).superRefine((q, ctx) => {
  if (q.objectives.length !== q.objectiveCount) {
    ctx.addIssue({ code: "custom", path: ["objectives"],
      message: `the roadmap has ${q.objectiveCount} objectives; `
        + `each has one row (found ${q.objectives.length})` });
  }
});

const NextQuarter = marketingSection({
  stop: marketingProse(400),
  start: marketingProse(400),
  continue: marketingProse(400),
  renewalProofPack: marketingProse(500),
  reviewDate: IsoDate,
  negotiationTrades: marketingProse(500),
});

/** The body of the account health and growth plan. */
export const MarketingAccountPlanBody = z.strictObject({
  accountSummary: AccountSummary,
  goalsAndResults: marketingTable(Goal, { min: 1 }),
  health: Health,
  stakeholders: marketingSection({
    people: marketingTable(Person, { min: 1 }),
    gaps: z.array(marketingProse(300)),
  }),
  commercialPosition: marketingSection({
    invoiced: Money,
    paid: Money,
    overdueDays: z.number().int().min(0),
    // Hours worked as a percent of the hours on the cost sheet.
    hoursAgainstSheet: z.number().min(0),
    // Extra hours go on a new order at the owner's price, paid first.
    extraHoursPerMonth: z.number().min(0),
    pendingRequestRoutings: z.array(text(1, 40)),
  }),
  growth: marketingSection({
    opportunities: marketingTable(Opportunity),
    stopRule: marketingProse(800),
  }),
  quarterlyReview: QuarterlyReview,
  nextQuarter: NextQuarter,
}).superRefine((b, ctx) => {
  const renewal = Date.parse(b.accountSummary.renewalDate);
  const want = new Date(renewal - 120 * 86400000).toISOString().slice(0, 10);
  if (b.nextQuarter.reviewDate !== want) {
    ctx.addIssue({ code: "custom", path: ["nextQuarter", "reviewDate"],
      message: `the review is 120 days before renewal (${want})` });
  }
});
export type MarketingAccountPlanBody =
  z.infer<typeof MarketingAccountPlanBody>;

/** The whole account health and growth plan: frame and body. */
export const MarketingAccountPlan =
  marketingArtifact("account-plan", MarketingAccountPlanBody);
export type MarketingAccountPlan = z.infer<typeof MarketingAccountPlan>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_ACCOUNT_PLAN_SECTIONS = {
  "Account summary": "accountSummary",
  "Goals and results": "goalsAndResults",
  "Health": "health",
  "Stakeholders": "stakeholders",
  "Commercial position": "commercialPosition",
  "Growth": "growth",
  "Quarterly review": "quarterlyReview",
  "Next quarter": "nextQuarter",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_ACCOUNT_PLAN_HEADER = [] as const;
