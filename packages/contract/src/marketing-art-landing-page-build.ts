import { z } from "zod";
import { IsoDate, Lang, Money, text } from "./primitives";
import {
  MarketingCount,
  MarketingGulfTime,
  MarketingMeasure,
  MarketingOwner,
  marketingKnown,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Summary = marketingSection({
  stagingUrl: text(1, 300),
  liveUrl: z.strictObject({ url: text(1, 300), isLive: z.boolean() }),
  buildReference: z.strictObject({ ref: text(1, 120), date: IsoDate }),
  pages: marketingTable(z.strictObject({
    path: text(1, 120),
    lang: Lang,
    dir: z.enum(["ltr", "rtl"]),
  }), { min: 1 }),
});

const Inputs = marketingSection({
  gaps: marketingTable(z.strictObject({
    gap: marketingProse(500),
    answeredBy: MarketingOwner,
    date: IsoDate,
  })),
});

const Stack = marketingSection({
  platform: text(1, 200),
  why: marketingProse(500),
  yearlyUpkeep: marketingKnown(Money),
});

const Kb = MarketingMeasure;

const Budget = z.strictObject({
  html: Kb,
  css: Kb,
  javascript: Kb,
  hero: Kb,
  fonts: Kb,
  total: Kb,
  thirdPartyRequests: MarketingCount,
});

const Performance = marketingSection({
  budget: Budget,
  lab: z.strictObject({
    lcp: MarketingMeasure,
    cls: z.number().min(0),
    weight: MarketingMeasure,
    requests: MarketingCount,
    method: text(1, 200),
    date: IsoDate,
  }),
  interaction: z.strictObject({
    kind: z.enum(["inp", "total-blocking-time"]),
    value: MarketingMeasure,
  }),
  mainAssets: z.strictObject({
    heroFormat: text(1, 120),
    hero: Kb,
    fontFiles: text(1, 200),
    fontsTotal: Kb,
  }),
  fieldData: marketingKnown(marketingProse(500)),
});

const Accessibility = marketingSection({
  checksRun: marketingProse(800),
  defectsOpen: z.union([z.array(text(1, 300)).min(1), z.literal("none")]),
  hreflang: text(1, 300),
  numeralStyle: z.enum(["western", "arabic-indic"]),
});

const Form = marketingSection({
  fields: marketingTable(z.strictObject({
    field: text(1, 80),
    reason: text(1, 200),
  }), { min: 1 }),
  hiddenFields: z.array(text(1, 60)),
  phoneFormat: z.strictObject({
    accepted: text(1, 200),
    stored: text(1, 120),
  }),
  spamControls: marketingProse(500),
  destination: z.strictObject({
    where: marketingProse(300),
    owner: MarketingOwner,
  }),
  failurePath: marketingProse(500),
  thankYouState: marketingProse(500),
  conversionEvent: z.strictObject({
    event: text(1, 60),
    fires: text(1, 200),
  }),
});

const EventRow = z.strictObject({
  event: text(1, 60),
  trigger: text(1, 200),
  system: text(1, 200),
  testMethod: text(1, 200),
  result: text(1, 200),
});

const Tracking = marketingSection({
  consentBehaviour: marketingProse(500),
  events: marketingTable(EventRow, { min: 1 }),
  serverSide: marketingOrNotApplicable(marketingProse(500)),
  containerId: text(1, 80),
  publishedVersionName: text(1, 120),
});

const Search = marketingSection({
  title: text(1, 200),
  description: text(1, 300),
  canonical: text(1, 200),
  robots: text(1, 200),
  sitemap: z.enum(["in", "out"]),
  schema: marketingOrNotApplicable(marketingProse(300)),
});

const Rollback = marketingSection({
  restorePointLocation: text(1, 200),
  restorePointTime: MarketingGulfTime,
  rollbackSteps: marketingProse(500),
  rollbackTime: MarketingMeasure,
});

const Maintenance = marketingSection({
  owners: z.strictObject({
    domain: marketingKnown(MarketingOwner),
    hosting: marketingKnown(MarketingOwner),
    tagsAndAnalytics: marketingKnown(MarketingOwner),
    crm: marketingKnown(MarketingOwner),
  }),
  renewals: z.strictObject({
    domain: marketingKnown(IsoDate),
    certificate: marketingKnown(IsoDate),
  }),
  handOverNotes: z.strictObject({
    where: text(1, 200),
    languages: z.array(Lang).min(1),
  }),
  standingRelease: text(1, 300),
});

/** The body of the built landing page, one key per template section. */
export const MarketingLandingPageBuildBody = z.strictObject({
  summary: Summary,
  inputsUsed: Inputs,
  stackAndReason: Stack,
  performance: Performance,
  accessibilityAndLanguage: Accessibility,
  formAndLeads: Form,
  tracking: Tracking,
  experimentHooks: marketingOrNotApplicable(marketingProse(500)),
  searchBasics: Search,
  restorePointAndRollback: Rollback,
  maintenance: Maintenance,
});
export type MarketingLandingPageBuildBody =
  z.infer<typeof MarketingLandingPageBuildBody>;

/** The whole built landing page: frame and body. */
export const MarketingLandingPageBuild =
  marketingArtifact("landing-page-build", MarketingLandingPageBuildBody);
export type MarketingLandingPageBuild =
  z.infer<typeof MarketingLandingPageBuild>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_LANDING_PAGE_BUILD_SECTIONS = {
  "Summary": "summary",
  "Inputs used": "inputsUsed",
  "Stack and reason": "stackAndReason",
  "Performance": "performance",
  "Accessibility and language": "accessibilityAndLanguage",
  "Form and leads": "formAndLeads",
  "Tracking": "tracking",
  "Experiment hooks": "experimentHooks",
  "Search basics": "searchBasics",
  "Restore point and rollback": "restorePointAndRollback",
  "Maintenance": "maintenance",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_LANDING_PAGE_BUILD_HEADER = [] as const;
