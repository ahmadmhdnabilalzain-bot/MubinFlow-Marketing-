import { z } from "zod";
import { text } from "./primitives";
import {
  MarketingCount,
  MarketingOwner,
  MarketingCalendarMonth,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { boundedText } from "./marketing-bounds";

const Reader = z.strictObject({ who: MarketingOwner, role: text(1, 120) });

const Page = z.strictObject({
  page: text(1, 80),
  question: text(1, 200),
  topNumber: text(1, 200),
  visuals: z.array(text(1, 200)).min(1),
  defaultRange: text(1, 80),
  filters: z.array(text(1, 80)),
});

const Metric = z.strictObject({
  metricEnglish: text(1, 120),
  metricArabic: text(1, 120),
  definitionLink: text(1, 200),
  formula: text(1, 300),
  source: text(1, 120),
  format: text(1, 80),
  comparisonBasis: text(1, 120),
});

const Term = z.strictObject({
  term: text(1, 80),
  definition: text(1, 300),
});

const PageQuestion = z.strictObject({
  page: text(1, 80),
  question: text(1, 300),
  decision: text(1, 300),
});

const Source = z.strictObject({
  source: text(1, 80),
  connector: text(1, 200),
  refreshRoute: text(1, 200),
  freshness: text(1, 80),
  joinKey: boundedText(1, 120, "id"),
  owner: MarketingOwner,
});

const Visual = z.strictObject({
  visual: text(1, 80),
  type: text(1, 80),
  metric: text(1, 120),
  dimension: text(1, 80),
  colourRule: text(1, 200),
  targetLine: marketingOrNotApplicable(text(1, 120)),
  reason: text(1, 80),
});

const Tile = z.strictObject({ tile: text(1, 120), redWhen: text(1, 200) });

const Body = z.strictObject({
  purposeAndAudience: marketingSection({
    audience: marketingTable(Reader, { min: 1 }),
    questionsAndDecisions: marketingTable(PageQuestion, { min: 1 }),
    tool: text(1, 200),
    terms: marketingTable(Term, { min: 1 }),
  }),
  pageMap: marketingSection({
    pages: marketingTable(Page, { min: 1 }),
    sampleData: marketingSection({
      page: text(1, 40),
      period: MarketingCalendarMonth,
      figures: marketingProse(800),
    }),
  }),
  metricDictionary: marketingTable(Metric, { min: 1 }),
  dataModel: marketingSection({
    sources: marketingTable(Source, { min: 1 }),
    extractAndBlends: text(1, 300),
  }),
  visualSpec: marketingSection({
    visuals: marketingTable(Visual, { min: 1 }),
    annotationRule: marketingProse(600),
  }),
  interactivityAndAccess: marketingSection({
    filters: z.array(text(1, 80)),
    defaults: text(1, 120),
    languageToggle: z.boolean(),
    viewers: z.array(MarketingOwner).min(1),
    editors: z.array(MarketingOwner).min(1),
    clientLinkRelease: text(1, 300),
    personalDataRule: marketingProse(500),
    minimumGroupSize: MarketingCount,
  }),
  qualityRules: marketingSection({
    reconciliation: marketingProse(500),
    healthTiles: marketingTable(Tile, { min: 3, max: 3 }),
  }),
  maintenance: marketingSection({
    refreshOwner: MarketingOwner,
    reviewCadence: text(1, 120),
    changeLog: text(1, 200),
    retirementRule: text(1, 200),
  }),
});

/** The body of the dashboard specification, one key per section. */
export const MarketingPerformanceDashboardBody = Body.superRefine((b, ctx) => {
  const pages = b.pageMap.pages;
  const last = pages.length - 1;
  if (!/outcome/i.test(pages[0]?.page ?? "")) {
    ctx.addIssue({ code: "custom", path: ["pageMap", "pages", 0, "page"],
      message: "page 1 is the outcome page" });
  }
  if (!/health/i.test(pages[last]?.page ?? "")) {
    ctx.addIssue({ code: "custom", path: ["pageMap", "pages", last, "page"],
      message: "the data-health page is last" });
  }
});
export type MarketingPerformanceDashboardBody =
  z.infer<typeof MarketingPerformanceDashboardBody>;

/** The whole dashboard specification: frame and body. */
export const MarketingPerformanceDashboard =
  marketingArtifact("performance-dashboard", MarketingPerformanceDashboardBody);
export type MarketingPerformanceDashboard =
  z.infer<typeof MarketingPerformanceDashboard>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_PERFORMANCE_DASHBOARD_SECTIONS = {
  "Purpose and audience": "purposeAndAudience",
  "Page map": "pageMap",
  "Metric dictionary": "metricDictionary",
  "Data model": "dataModel",
  "Visual spec": "visualSpec",
  "Interactivity and access": "interactivityAndAccess",
  "Quality rules": "qualityRules",
  "Maintenance": "maintenance",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_PERFORMANCE_DASHBOARD_HEADER = [] as const;
