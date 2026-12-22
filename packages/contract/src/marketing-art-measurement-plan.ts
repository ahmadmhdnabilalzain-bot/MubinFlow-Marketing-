import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingAgentId,
} from "./marketing-org";
import {
  MarketingMeasure,
  MarketingOwner,
  MarketingPercent,
  MarketingQuantity,
  MarketingWeekday,
  marketingKnown,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingTextList } from "./marketing-fields-b2";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingTargetOpen, MarketingTargetRow } from
  "./marketing-targets";
import { boundedText } from "./marketing-bounds";

const EventName = z.string().regex(/^[a-z][a-z0-9_]*$/);

const BaselineFigure = z.strictObject({
  figure: text(1, 160),
  source: text(1, 160),
  window: z.strictObject({ from: IsoDate, to: IsoDate }),
  value: marketingKnown(MarketingMeasure),
});

const Fault = z.strictObject({
  fault: text(1, 300),
  severity: z.enum(["blocks-decisions", "biases-decisions", "cosmetic"]),
});

const BaselineAudit = marketingSection({
  baseline: marketingTable(BaselineFigure, { min: 1 }),
  measurableToday: marketingTextList(),
  faults: marketingTable(Fault),
  reporting: z.strictObject({
    currency: z.literal("AED"),
    timeZone: z.literal("Gulf Standard Time"),
    weekStart: MarketingWeekday,
  }),
});

const Decision = z.strictObject({
  decision: text(1, 200),
  owner: MarketingOwner,
  cadence: z.enum(["weekly", "monthly", "quarterly"]),
});

const Kpi = z.strictObject({
  kpi: text(1, 160),
  kind: z.enum(["outcome", "driver", "diagnostic"]),
  eventsOrSource: marketingTextList(160),
  dataSource: text(1, 200),
  target: marketingKnown(MarketingQuantity),
  basis: z.strictObject({
    kind: z.enum(["client-goal", "history", "benchmark"]),
    note: text(1, 200).optional(),
  }),
});

/** The growth targets of the tier the client chose: the machine's
 * rows, shown as they are (the host refuses rows that differ). */
const GrowthTargets = marketingSection({
  tier: z.enum(["lean", "standard", "ambitious"]),
  rows: marketingTable(MarketingTargetRow),
  noBasisYet: marketingTable(MarketingTargetOpen),
});

const TrackedEvent = z.strictObject({
  event: EventName,
  trigger: text(1, 200),
  parameters: z.array(text(1, 60)),
  keyEvent: z.boolean(),
  valueAed: Money,
  builder: MarketingOwner,
  test: text(1, 200),
});

const Events = marketingSection({
  expected: marketingProse(800),
  list: marketingTable(TrackedEvent, { min: 1 }),
  offline: z.strictObject({
    captureRoute: marketingProse(600),
    undercount: MarketingPercent,
  }),
});

const UtmRules = marketingSection({
  allowedValues: marketingTable(z.strictObject({
    parameter: text(1, 60),
    values: marketingTextList(120),
  }), { min: 1 }),
  caseRule: text(1, 120),
  linksCreatedBy: text(1, 200),
  registerLocation: text(1, 200),
});

const Source = z.strictObject({
  source: text(1, 120),
  accountId: marketingKnown(boundedText(1, 120, "id")),
  route: z.enum(["export", "api"]),
  method: text(1, 80),
  refresh: text(1, 60),
  lag: MarketingMeasure,
  owner: MarketingOwner,
});

const DataSources = marketingSection({
  sources: marketingTable(Source, { min: 1 }),
  joinKeys: marketingTextList(80),
  currency: z.literal("AED"),
  timeZone: z.literal("Gulf Standard Time"),
});

const Attribution = marketingSection({
  outcomeQuestion: text(1, 300),
  channelQuestion: text(1, 300),
  campaignQuestion: text(1, 300),
  tolerances: text(1, 300),
});

const Consent = marketingSection({
  banner: text(1, 300),
  modellingExpected: z.boolean(),
  retentionMonths: z.number().int().min(1),
  personalDataRule: text(1, 300),
  contentReview: marketingOrNotApplicable(MarketingOwner),
});

const Rhythm = marketingSection({
  weeklyReportDay: MarketingWeekday,
  monthlyReportDay: z.number().int().min(1).max(31),
  alerts: marketingTextList(),
  recipients: z.array(MarketingAgentId).min(1),
});

const BuildTask = z.strictObject({
  task: text(1, 200),
  owner: MarketingOwner,
  due: IsoDate,
  verifiedBy: MarketingOwner,
  howVerified: text(1, 120),
});

/** The body of the measurement plan, one key per template section. */
export const MarketingMeasurementPlanBody = z.strictObject({
  baselineAudit: BaselineAudit,
  decisions: marketingTable(Decision, { min: 3, max: 5 }),
  kpiMap: marketingTable(Kpi, { min: 1 }),
  growthTargets: GrowthTargets,
  events: Events,
  utmRules: UtmRules,
  dataSources: DataSources,
  attributionStance: Attribution,
  consentPrivacy: Consent,
  reportingRhythm: Rhythm,
  buildList: marketingTable(BuildTask, { min: 1 }),
});
export type MarketingMeasurementPlanBody =
  z.infer<typeof MarketingMeasurementPlanBody>;

/** The whole measurement plan: frame and body. */
export const MarketingMeasurementPlan =
  marketingArtifact("measurement-plan", MarketingMeasurementPlanBody);
export type MarketingMeasurementPlan =
  z.infer<typeof MarketingMeasurementPlan>;

/** Template heading -> body key. */
export const MARKETING_MEASUREMENT_PLAN_SECTIONS = {
  "Baseline and tracking audit": "baselineAudit",
  "Decisions": "decisions",
  "KPI map": "kpiMap",
  "Growth targets": "growthTargets",
  "Events": "events",
  "UTM rules": "utmRules",
  "Data sources and joins": "dataSources",
  "Attribution stance": "attributionStance",
  "Consent, privacy and retention": "consentPrivacy",
  "Reporting rhythm": "reportingRhythm",
  "Build list": "buildList",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_MEASUREMENT_PLAN_HEADER = [] as const;
