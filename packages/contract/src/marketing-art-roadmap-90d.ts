import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingLooseMeasure,
  MarketingMeasure,
  MarketingOwner,
  MarketingWeekday,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingTextList } from "./marketing-fields-b2";
import { marketingArtifact } from "./marketing-envelope";

const MilestoneId = z.string().regex(/^M[1-9]\d*$/);

const Milestone = z.strictObject({
  id: MilestoneId,
  state: text(1, 200),
  owner: MarketingOwner,
  date: IsoDate,
  dependsOn: z.array(MilestoneId),
  testOfDone: text(1, 200),
});
const Milestones = marketingTable(Milestone, { min: 1 });

const Outcome = z.strictObject({
  outcome: text(1, 200),
  measure: MarketingMeasure,
  date: IsoDate,
});

const Quarter = marketingSection({
  startDate: IsoDate,
  endDate: IsoDate,
  monthlyBudget: Money,
  outcomes: marketingTable(Outcome, { min: 3, max: 3 }),
});

const Test = z.strictObject({
  test: text(1, 120),
  hypothesis: text(1, 300),
  metric: text(1, 200),
  sample: MarketingLooseMeasure,
  stopDate: IsoDate,
});

const Foundations = marketingSection({
  outcome: text(1, 300),
  exitGate: marketingTextList(),
  milestones: Milestones,
});

const Launch = marketingSection({
  outcome: text(1, 300),
  entryGate: text(1, 300),
  exitGate: marketingTextList(),
  firstTests: marketingTable(Test, { min: 1 }),
  milestones: Milestones,
});

const Optimise = marketingSection({
  outcome: text(1, 300),
  scaleRule: z.strictObject({
    raise: MarketingMeasure,
    whileCostPerJobUnder: Money,
    minConversions: MarketingMeasure,
  }),
  stopRule: z.strictObject({
    capacityBookedOver: MarketingMeasure,
    action: marketingProse(800),
  }),
  milestones: Milestones,
});

const CalendarEvent = z.strictObject({
  event: text(1, 160),
  from: IsoDate,
  to: IsoDate,
  status: z.enum(["estimate", "confirmed"]),
  source: text(1, 200),
});

const CalendarOverlay = marketingSection({
  events: marketingTable(CalendarEvent, { min: 1 }),
  capacityPeaks: marketingProse(600),
  approvalLeadTime: MarketingMeasure,
});

const Review = z.strictObject({
  review: text(1, 80),
  date: IsoDate,
  decisionRule: text(1, 300),
});

const ReviewRhythm = marketingSection({
  weeklyCheckDay: MarketingWeekday,
  reviews: marketingTable(Review, { min: 2, max: 2 }),
});

/** The body of the 90-day roadmap, one key per template section. */
export const MarketingRoadmap90dBody = z.strictObject({
  quarter: Quarter,
  phaseFoundations: Foundations,
  phaseLaunch: Launch,
  phaseOptimise: Optimise,
  calendarOverlay: CalendarOverlay,
  criticalPath: marketingSection({
    chain: z.array(MilestoneId).min(1),
    slips: marketingProse(600),
  }),
  reviewRhythm: ReviewRhythm,
}).superRefine((b, ctx) => {
  const all = [b.phaseFoundations, b.phaseLaunch, b.phaseOptimise]
    .map((p) => p.milestones);
  const ids = new Set<string>();
  all.forEach((rows, p) => rows.forEach((r, i) => {
    const key = ["phaseFoundations", "phaseLaunch", "phaseOptimise"][p];
    if (ids.has(r.id)) {
      ctx.addIssue({ code: "custom", message: `${r.id} is listed twice`,
        path: [key as string, "milestones", i, "id"] });
    }
    ids.add(r.id);
  }));
  const phases = ["phaseFoundations", "phaseLaunch", "phaseOptimise"];
  all.forEach((rows, p) => rows.forEach((r, i) => r.dependsOn
    .forEach((d, j) => {
      if (!ids.has(d)) {
        ctx.addIssue({ code: "custom",
          message: `${d} is not a milestone of this roadmap`,
          path: [phases[p] as string, "milestones", i, "dependsOn", j] });
      }
    })));
  b.criticalPath.chain.forEach((c, i) => {
    if (!ids.has(c)) {
      ctx.addIssue({ code: "custom",
        message: `${c} is not a milestone of this roadmap`,
        path: ["criticalPath", "chain", i] });
    }
  });
  if (b.quarter.endDate <= b.quarter.startDate) {
    ctx.addIssue({ code: "custom", path: ["quarter", "endDate"],
      message: "the quarter ends after it starts" });
  }
});
export type MarketingRoadmap90dBody = z.infer<typeof MarketingRoadmap90dBody>;

/** The whole 90-day roadmap: frame and body. */
export const MarketingRoadmap90d =
  marketingArtifact("roadmap-90d", MarketingRoadmap90dBody);
export type MarketingRoadmap90d = z.infer<typeof MarketingRoadmap90d>;

/** Template heading -> body key. */
export const MARKETING_ROADMAP_90D_SECTIONS = {
  "Quarter": "quarter",
  "Phase 1: foundations": "phaseFoundations",
  "Phase 2: launch": "phaseLaunch",
  "Phase 3: optimise": "phaseOptimise",
  "Calendar overlay": "calendarOverlay",
  "Critical path": "criticalPath",
  "Review rhythm": "reviewRhythm",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_ROADMAP_90D_HEADER = [] as const;
