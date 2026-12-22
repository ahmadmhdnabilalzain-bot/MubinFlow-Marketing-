import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingGulfTime,
  MarketingPercent,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingColour } from "./marketing-fields-b3";
import { MarketingAgentId } from "./marketing-org";
import { marketingArtifact } from "./marketing-envelope";
import { boundedText } from "./marketing-bounds";

const Overall = marketingSection({
  issued: MarketingGulfTime,
  colour: MarketingColour,
  reason: marketingProse(500),
  committedDate: IsoDate,
  forecastDate: IsoDate,
  gapWorkingDays: z.number().int(),
  p85Date: IsoDate.optional(), // template: "when it differs"
  buffer: z.strictObject({
    sizeDays: z.number().min(0),
    usedDays: z.number().min(0),
    usedAtLastReport: z.number().min(0),
    percentConsumed: MarketingPercent,
    percentPathDone: MarketingPercent,
  }),
  trend: z.enum(["improving", "flat", "worsening"]),
});

const Cause = z.enum(["missing-input", "unclear-brief",
  "waiting-for-signer", "capacity", "technical", "external"]);

const Item = z.strictObject({
  id: boundedText(1, 20, "id"),
  name: text(1, 120),
  owner: MarketingAgentId,
  colour: z.enum(["amber", "red"]),
  cause: Cause,
  detail: marketingProse(500),
  impactDays: z.number().min(0),
  action: marketingProse(600),
  escalationLevel: z.number().int().min(0).max(3),
});

const Signer = z.strictObject({
  signer: MarketingAgentId,
  count: z.number().int().min(0),
});

const TooFew = z.literal("too few");

const CycleRow = z.strictObject({
  class: text(1, 40),
  items: z.number().int().min(0),
  medianDays: z.union([z.number().min(0), TooFew]),
  p85Days: z.union([z.number().min(0), TooFew]),
}).superRefine((r, ctx) => {
  const few = r.items < 10;
  (["medianDays", "p85Days"] as const).forEach((k) => {
    if ((r[k] === "too few") !== few) {
      ctx.addIssue({ code: "custom", path: [k], message: few
        ? "under ten items is too few" : "ten items or more has figures" });
    }
  });
});

const Milestone = z.strictObject({ name: text(1, 120), date: IsoDate });

const Progress = marketingSection({
  delivered: z.number().int().min(0),
  inReview: z.strictObject({
    count: z.number().int().min(0),
    bySigner: marketingTable(Signer),
    oldestAgeDays: z.number().min(0),
  }),
  started: z.number().int().min(0),
  dueNext: z.number().int().min(0),
  throughput: z.number().int().min(0),
  onTime: z.strictObject({
    percent: MarketingPercent,
    onTimeItems: z.number().int().min(0),
    finishedItems: z.number().int().min(1),
    colour: MarketingColour,
  }),
  rework: z.strictObject({
    percent: MarketingPercent,
    count: z.number().int().min(0),
    outOf: z.number().int().min(1),
  }),
  cycleTimeByClass: marketingTable(CycleRow),
  oldestInProgress: z.strictObject({
    id: boundedText(1, 20, "id"),
    ageDays: z.number().min(0),
  }),
  milestones: marketingTable(Milestone, { min: 3, max: 3 }),
  holidaysOrLeave: marketingTable(z.strictObject({
    what: text(1, 200),
    dates: z.array(IsoDate).min(1),
  })),
  capacityAbove90: z.union([
    marketingTable(z.strictObject({
      agent: MarketingAgentId,
      percent: MarketingPercent.min(90),
    }), { min: 1 }),
    z.literal("None"),
  ]),
  alerts: z.array(text(1, 300)),
});

/** The body of a status report, one key per section and header fact. */
export const MarketingStatusReportBody = z.strictObject({
  reportNumber: z.number().int().min(1),
  period: z.strictObject({ from: IsoDate, to: IsoDate }),
  overall: Overall,
  redAndAmberItems: marketingTable(Item),
  progress: Progress,
}).superRefine((b, ctx) => {
  if (b.period.to < b.period.from) {
    ctx.addIssue({ code: "custom", path: ["period", "to"],
      message: "the period ends after it starts" });
  }
});
export type MarketingStatusReportBody =
  z.infer<typeof MarketingStatusReportBody>;

/** The whole status report: frame and body. */
export const MarketingStatusReport =
  marketingArtifact("status-report", MarketingStatusReportBody);
export type MarketingStatusReport = z.infer<typeof MarketingStatusReport>;

/** Template heading -> body key. */
export const MARKETING_STATUS_REPORT_SECTIONS = {
  "Overall": "overall",
  "Red and amber items": "redAndAmberItems",
  "Progress": "progress",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_STATUS_REPORT_HEADER =
  ["period", "reportNumber"] as const;
