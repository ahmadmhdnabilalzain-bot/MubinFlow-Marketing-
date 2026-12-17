import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingCount,
  MarketingMeasure,
  MarketingCalendarMonth,
  marketingOptionalSection,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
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

const Messaging = z.strictObject({
  sent: MarketingCount,
  delivered: MarketingCount,
  replies: MarketingCount,
  ordersOrBookings: MarketingCount,
  optOuts: MarketingCount,
  qualityRating: text(1, 40),
  messagingTier: MarketingCount,
  spend: Money,
  rateCardDate: IsoDate,
});

const Win = z.strictObject({
  source: text(1, 80),
  leads: MarketingCount,
  winRate: MarketingMeasure,
});

const Gap = z.strictObject({
  source: text(1, 120),
  platform: Money,
  storeOrCrm: Money,
  gap: MarketingMeasure,
  usualGap: MarketingMeasure,
});

const Test = z.strictObject({
  hypothesis: marketingProse(300),
  sample: text(1, 200),
  result: marketingProse(500),
  decision: marketingProse(300),
});

/** The body of the monthly lifecycle report, one key per section. */
export const MarketingLifecycleReportBody = z.strictObject({
  period: marketingSection({ month: MarketingCalendarMonth,
    dataCutOff: IsoDate }),
  headline: marketingTable(marketingProse(500), { min: 3, max: 3 }),
  listHealth: marketingSection({
    sendableList: marketingSection({
      size: MarketingCount,
      change: MarketingMeasure,
    }),
    growth: marketingTable(Source, { min: 1 }),
    heldOut: marketingSection({
      contacts: MarketingCount,
      why: text(1, 200),
    }),
    rates: marketingSection({
      unsubscribe: MarketingMeasure,
      complaint: MarketingMeasure,
      bounce: MarketingMeasure,
    }),
    spamRate: marketingSection({
      highestDaily: MarketingMeasure,
      reputation: text(1, 80),
    }),
  }),
  flows: marketingSection({
    rows: marketingTable(Flow, { min: 1 }),
    holdout: marketingOrNotApplicable(marketingProse(500)),
  }),
  campaigns: marketingSection({
    rows: marketingTable(Send, { min: 1 }),
    best: BestWorst,
    worst: BestWorst,
  }),
  whatsappAndSms: marketingSection({
    whatsapp: Messaging,
    refusalRate: marketingOrNotApplicable(marketingSection({
      before: MarketingMeasure,
      after: MarketingMeasure,
    })),
    sms: marketingOrNotApplicable(Messaging),
  }),
  crmAndPipeline: marketingSection({
    dataQuality: marketingSection({
      duplicateRate: MarketingMeasure,
      unknownSourceShare: MarketingMeasure,
    }),
    leadStage: marketingOptionalSection({
      leadsBySource: marketingTable(Win, { min: 1 }),
      firstTouch: text(1, 200),
      qualifiedRate: MarketingMeasure,
      staleDeals: MarketingCount,
    }),
    reconciliation: marketingTable(Gap, { min: 1 }),
    flags: marketingProse(500),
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
