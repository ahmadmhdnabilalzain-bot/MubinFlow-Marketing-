import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingCount,
  MarketingMeasure,
  MarketingPeriod,
  marketingKnown,
  marketingOptionalSection,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingOrNotApplicableB7a } from "./marketing-fields-b7a";
import { marketingArtifact } from "./marketing-envelope";

const Source = z.strictObject({ source: text(1, 80), added: MarketingCount });

const Flow = z.strictObject({
  flow: text(1, 80),
  entrants: MarketingCount,
  ordersOrLeads: MarketingCount,
  revenue: Money,
  perRecipient: Money,
});

const Send = z.strictObject({
  send: text(1, 80),
  audience: MarketingCount,
  clicks: MarketingMeasure,
  ordersOrLeads: MarketingCount,
  revenue: Money,
});

const BestWorst = z.strictObject({
  send: text(1, 80),
  reason: marketingProse(400),
});

const Win = z.strictObject({
  source: text(1, 80),
  leads: MarketingCount,
  winRate: marketingKnown(MarketingMeasure),
});

const Gap = z.strictObject({
  source: text(1, 120),
  attributed: Money,
  recorded: Money,
  gap: MarketingMeasure,
  usualGap: MarketingMeasure,
});

const Test = z.strictObject({
  hypothesis: marketingProse(300),
  sample: marketingKnown(text(1, 200)),
  result: marketingProse(500),
  decision: marketingProse(300),
});

/** The body of the monthly lifecycle report, one key per section. */
export const MarketingLifecycleReportBody = z.strictObject({
  period: marketingSection({ month: MarketingPeriod, dataCutOff: IsoDate }),
  headline: marketingTable(marketingProse(500), { min: 3, max: 3 }),
  listHealth: marketingSection({
    sendableList: MarketingCount,
    listChange: MarketingMeasure,
    growthBySource: marketingTable(Source),
    unsubscribeRate: MarketingMeasure,
    complaintRate: MarketingMeasure,
    bounceRate: MarketingMeasure,
    spamRate: MarketingMeasure,
    reputation: text(1, 80),
  }),
  flows: marketingSection({
    rows: marketingTable(Flow, { min: 1 }),
    holdout: marketingOrNotApplicableB7a(marketingProse(500)),
  }),
  campaigns: marketingSection({
    rows: marketingTable(Send, { min: 1 }),
    best: BestWorst,
    worst: BestWorst,
  }),
  whatsappAndSms: marketingSection({
    delivered: MarketingCount,
    replies: MarketingCount,
    ordersOrBookings: marketingProse(300),
    optOuts: MarketingCount,
    qualityRating: text(1, 40),
    messagingTier: MarketingCount,
    spend: Money,
    rateCardRead: IsoDate,
    sms: marketingOrNotApplicableB7a(marketingProse(300)),
  }),
  crmAndPipeline: marketingSection({
    leadStage: marketingOptionalSection({
      leadsBySource: marketingTable(Win),
      firstTouch: text(1, 200),
      qualifiedRate: MarketingMeasure,
      staleDeals: MarketingCount,
    }),
    duplicateRate: MarketingMeasure,
    unknownSourceShare: MarketingMeasure,
    reconciliation: marketingTable(Gap, { min: 1 }),
  }),
  testsAndLearnings: marketingTable(Test, { min: 1 }),
});
export type MarketingLifecycleReportBody =
  z.infer<typeof MarketingLifecycleReportBody>;

/** The whole monthly lifecycle report: frame and body. */
export const MarketingLifecycleReport =
  marketingArtifact("lifecycle-report", MarketingLifecycleReportBody);
export type MarketingLifecycleReport =
  z.infer<typeof MarketingLifecycleReport>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_LIFECYCLE_REPORT_SECTIONS = {
  "Period": "period",
  "Headline": "headline",
  "List health": "listHealth",
  "Flows": "flows",
  "Campaigns": "campaigns",
  "WhatsApp and SMS": "whatsappAndSms",
  "CRM and pipeline": "crmAndPipeline",
  "Tests and learnings": "testsAndLearnings",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_LIFECYCLE_REPORT_HEADER = [] as const;
