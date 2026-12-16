import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingCount,
  MarketingMeasure,
  MarketingQuantity,
  marketingKnown,
  marketingOptionalSection,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingStrand, marketingHasEveryStrand } from "./marketing-strands";

const Kpi = z.strictObject({
  kpi: text(1, 80),
  thisMonth: marketingKnown(MarketingQuantity),
  lastMonth: marketingKnown(MarketingQuantity),
  lastYear: marketingKnown(MarketingQuantity),
  target: marketingKnown(MarketingQuantity),
}).superRefine((r, ctx) => {
  const unit = (v: unknown) => (v && typeof v === "object" && "unit" in v
    ? String((v as { unit: string }).unit) : "aed");
  const known = (v: unknown) => !(v && typeof v === "object"
    && "notKnown" in v);
  if (known(r.thisMonth) && known(r.target)
    && unit(r.thisMonth) !== unit(r.target)) {
    ctx.addIssue({ code: "custom", path: ["target"],
      message: "the target is in the same unit as the measure" });
  }
});

const Movement = z.strictObject({
  movement: marketingProse(400),
  cause: marketingKnown(marketingProse(800)),
});

const Shipped = z.strictObject({
  changeSet: z.string().regex(/^CS-\d+$/),
  date: IsoDate,
  change: text(1, 200),
  firstRead: text(1, 200),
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
  followed: z.boolean(),
  pageLifted: text(1, 200),
});

/** One strand: the measure it is read by, this month and last. */
const StrandLine = z.strictObject({
  strand: MarketingStrand,
  measure: text(1, 160),
  thisMonth: marketingKnown(MarketingQuantity),
  lastMonth: marketingKnown(MarketingQuantity),
  source: text(1, 200),
  reading: marketingProse(400),
});

const Local = marketingOptionalSection({
  views: marketingKnown(MarketingMeasure),
  calls: marketingKnown(MarketingMeasure),
  directionRequests: marketingKnown(MarketingMeasure),
  reviewCount: MarketingCount,
  rating: MarketingMeasure,
  replyRate: MarketingMeasure,
  linksWon: marketingTable(Link),
  outreachInProgress: marketingProse(500),
});

/** The body of the monthly ranking report, one key per section. */
export const MarketingRankingReportBody = z.strictObject({
  headline: marketingTable(marketingProse(400), { min: 1, max: 5 }),
  scorecard: marketingTable(Kpi, { min: 1 }),
  whatChangedAndWhy: marketingTable(Movement),
  workShipped: marketingTable(Shipped),
  rankings: marketingTable(Cluster, { min: 1 }),
  strands: marketingTable(StrandLine, { min: 5, max: 5 }),
  localAndLinks: Local,
  methodNote: marketingSection({
    dataSources: z.array(text(1, 200)).min(1),
    dateRange: marketingSection({ from: IsoDate, to: IsoDate }),
    tracker: marketingSection({
      country: text(1, 40),
      device: text(1, 40),
      city: text(1, 60),
      language: text(1, 40),
    }),
    termsTracked: MarketingCount,
    brandTermList: marketingSection({
      version: text(1, 20),
      lastChanged: IsoDate,
    }),
    collectionChanges: marketingProse(500),
  }),
});
export type MarketingRankingReportBody =
  z.infer<typeof MarketingRankingReportBody>;

/** The whole monthly ranking and traffic report: frame and body. */
export const MarketingRankingReport =
  marketingArtifact("ranking-report", MarketingRankingReportBody)
    .superRefine((doc, ctx) => {
      if (!marketingHasEveryStrand(doc.body.strands)) {
        ctx.addIssue({ code: "custom", path: ["body", "strands"],
          message: "one row for each of SEO, GEO, AEO, AIO and SXO" });
      }
    });
export type MarketingRankingReport = z.infer<typeof MarketingRankingReport>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_RANKING_REPORT_SECTIONS = {
  "Headline": "headline",
  "Scorecard": "scorecard",
  "What changed and why": "whatChangedAndWhy",
  "Work shipped": "workShipped",
  "Rankings": "rankings",
  "Strands": "strands",
  "Local and links": "localAndLinks",
  "Method note": "methodNote",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_RANKING_REPORT_HEADER = [] as const;
