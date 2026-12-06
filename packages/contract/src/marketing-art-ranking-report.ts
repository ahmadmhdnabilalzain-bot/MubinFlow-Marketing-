import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingQuantity,
  marketingKnown,
  marketingOptionalSection,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingCount } from "./marketing-fields-b7a";
import { marketingArtifact } from "./marketing-envelope";

const Kpi = z.strictObject({
  kpi: text(1, 80),
  thisMonth: marketingKnown(MarketingQuantity),
  lastMonth: marketingKnown(MarketingQuantity),
  lastYear: marketingKnown(MarketingQuantity),
  target: marketingKnown(MarketingQuantity),
});

const Movement = z.strictObject({
  movement: marketingProse(400),
  cause: marketingKnown(marketingProse(800)),
});

const Shipped = z.strictObject({
  changeSet: text(1, 40),
  date: IsoDate,
  change: text(1, 200),
  firstRead: marketingKnown(marketingProse(500)),
});

const Cluster = z.strictObject({
  cluster: text(1, 120),
  termsTracked: MarketingCount,
  inTop3: MarketingCount,
  inTop10: MarketingCount,
  change: z.number().int(),
});

const Link = z.strictObject({
  link: text(1, 200),
  pageLifted: marketingKnown(text(1, 200)),
});

const Local = marketingOptionalSection({
  views: marketingKnown(MarketingMeasure),
  calls: marketingKnown(MarketingMeasure),
  directionRequests: marketingKnown(MarketingMeasure),
  reviewCount: MarketingCount,
  rating: MarketingMeasure,
  replyRate: marketingKnown(MarketingMeasure),
  linksWon: marketingTable(Link),
});

/** The body of the monthly ranking report, one key per section. */
export const MarketingRankingReportBody = z.strictObject({
  headline: marketingTable(marketingProse(400), { min: 1, max: 5 }),
  scorecard: marketingTable(Kpi, { min: 1 }),
  whatChangedAndWhy: marketingTable(Movement),
  workShipped: marketingTable(Shipped),
  rankings: marketingTable(Cluster, { min: 1 }),
  localAndLinks: Local,
  methodNote: marketingSection({
    dataSources: marketingProse(500),
    dateRanges: text(1, 120),
    trackerCountry: text(1, 40),
    trackerDevice: text(1, 40),
    trackerCity: text(1, 60),
    brandTermListVersion: text(1, 120),
    collectionChanges: marketingProse(500).optional(),
  }),
});
export type MarketingRankingReportBody =
  z.infer<typeof MarketingRankingReportBody>;

/** The whole monthly ranking and traffic report: frame and body. */
export const MarketingRankingReport =
  marketingArtifact("ranking-report", MarketingRankingReportBody);
export type MarketingRankingReport = z.infer<typeof MarketingRankingReport>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_RANKING_REPORT_SECTIONS = {
  "Headline": "headline",
  "Scorecard": "scorecard",
  "What changed and why": "whatChangedAndWhy",
  "Work shipped": "workShipped",
  "Rankings": "rankings",
  "Local and links": "localAndLinks",
  "Method note": "methodNote",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_RANKING_REPORT_HEADER = [] as const;
