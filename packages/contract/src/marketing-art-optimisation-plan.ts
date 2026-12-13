import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import { MarketingAgentId } from "./marketing-org";
import {
  MarketingCount,
  MarketingMeasure,
  marketingKnown,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingLayer, MarketingLight } from "./marketing-fields-b7a";
import { marketingArtifact } from "./marketing-envelope";

const Pacing = z.strictObject({
  channel: text(1, 80),
  planned: Money,
  actual: Money,
  ratio: z.number().min(0),
  cause: marketingProse(300).optional(),
});

const Windowed = z.strictObject({
  count: MarketingCount,
  from: IsoDate,
  to: IsoDate,
});

const Status = z.strictObject({
  channel: text(1, 80),
  light: MarketingLight,
  spendMonthToDate: Money,
  dailyBudget: marketingOrNotApplicable(Money),
  costPerQualifiedResult: marketingOrNotApplicable(Money),
  deflatedReturn: marketingOrNotApplicable(MarketingMeasure),
  marginalReturn: marketingOrNotApplicable(
    marketingKnown(MarketingMeasure)),
  learningState: text(1, 120),
  lastEditDate: marketingOrNotApplicable(IsoDate),
  note: text(1, 300),
});

const Diagnosis = z.strictObject({
  channel: text(1, 80),
  layer: MarketingLayer,
  evidence: marketingProse(500),
  test: text(1, 300),
});

const Decision = z.strictObject({
  change: marketingProse(500),
  why: marketingProse(500),
  layer: MarketingLayer,
  owner: MarketingAgentId,
  due: IsoDate,
  metric: text(1, 300),
  readDate: IsoDate,
  reversalRule: text(1, 200),
});

const Held = z.strictObject({ item: text(1, 120), reason: text(1, 300) });

const Running = z.strictObject({
  test: text(1, 200),
  metric: text(1, 120),
  status: marketingProse(500),
  nextRead: IsoDate,
});

const Block = marketingSection({
  doThisWeek: z.array(text(1, 400)).min(1),
  doNotTouch: z.array(text(1, 300)).min(1),
  reportBack: text(1, 300),
  dependencies: z.array(text(1, 300)).min(1),
});

const Body = z.strictObject({
  weekAndVerdict: marketingSection({
    weekStart: IsoDate,
    weekEnd: IsoDate,
    excludedDays: marketingSection({
      dates: z.array(IsoDate).min(1),
      why: text(1, 300),
    }),
    verdict: z.enum(["ahead", "on-track", "behind", "at-risk"]),
    decidingNumber: text(1, 300),
    mainRisk: text(1, 200),
  }),
  reconciledPosition: marketingSection({
    businessResult: marketingSection({
      thisWeek: Windowed,
      lastWeek: Windowed,
      monthToDate: Windowed,
      source: text(1, 120),
      goal: MarketingCount,
    }),
    platformAgainstBusiness: marketingSection({
      ratio: MarketingMeasure,
      tolerance: MarketingMeasure,
    }),
    causeOfTheGap: marketingProse(500),
    deflatedReturn: marketingOrNotApplicable(
      marketingTable(z.strictObject({
        channel: text(1, 80), value: MarketingMeasure,
      }), { min: 1 })),
    monthEndForecast: marketingSection({
      low: MarketingCount,
      base: MarketingCount,
      high: MarketingCount,
      runRate: MarketingCount,
      driver: text(1, 200),
    }),
    pacing: marketingTable(Pacing, { min: 1 }),
  }),
  channelStatus: marketingTable(Status, { min: 1 }),
  diagnoses: marketingTable(Diagnosis),
  decisionsThisWeek: marketingTable(Decision, { max: 3 }),
  notChanging: marketingTable(Held),
  boundariesThisWeek: marketingSection({
    didAlone: z.array(marketingProse(300)),
    preparedForRelease: z.array(marketingProse(300)),
    willNotDo: z.array(marketingProse(300)),
  }),
  testsAndLeadQuality: marketingSection({
    testsRunning: marketingTable(Running),
    leadQuality: marketingSection({
      medianResponse: MarketingMeasure,
      targetResponse: MarketingMeasure,
      qualifiedRate: MarketingMeasure,
      spamRate: MarketingMeasure,
      outcomeUploadStatus: text(1, 200),
    }),
  }),
  actionsBySpecialist: marketingSection({
    "seo-specialist": Block,
    "ppc-specialist": Block,
    "cro-specialist": Block,
    "crm-email-specialist": Block,
  }),
  messageForTheAccountManager: marketingSection({
    verdict: marketingProse(300),
    changing: marketingProse(300),
    need: marketingProse(300),
  }),
});

/** The body of the weekly optimisation plan, one key per section. */
export const MarketingOptimisationPlanBody = Body.superRefine((b, ctx) => {
  b.reconciledPosition.pacing.forEach((p, i) => {
    if ((p.ratio < 0.85 || p.ratio > 1.1) && !p.cause) {
      ctx.addIssue({ code: "custom",
        path: ["reconciledPosition", "pacing", i, "cause"],
        message: "a ratio outside 0.85 to 1.10 needs its cause" });
    }
  });
  b.channelStatus.forEach((s) => {
    const diagnosed = b.diagnoses.some((d) => d.channel === s.channel);
    if (s.light === "red" && !diagnosed) {
      ctx.addIssue({ code: "custom", path: ["diagnoses"],
        message: `${s.channel} is red and has no diagnosis` });
    }
  });
});
export type MarketingOptimisationPlanBody =
  z.infer<typeof MarketingOptimisationPlanBody>;

/** The whole weekly optimisation plan: frame and body. */
export const MarketingOptimisationPlan =
  marketingArtifact("optimisation-plan", MarketingOptimisationPlanBody);
export type MarketingOptimisationPlan =
  z.infer<typeof MarketingOptimisationPlan>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_OPTIMISATION_PLAN_SECTIONS = {
  "Week and verdict": "weekAndVerdict",
  "Reconciled position": "reconciledPosition",
  "Channel status": "channelStatus",
  "Diagnoses": "diagnoses",
  "Decisions this week": "decisionsThisWeek",
  "Not changing": "notChanging",
  "Boundaries this week": "boundariesThisWeek",
  "Tests and lead quality": "testsAndLeadQuality",
  "Actions by specialist": "actionsBySpecialist",
  "Message for the account manager": "messageForTheAccountManager",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_OPTIMISATION_PLAN_HEADER = [] as const;
