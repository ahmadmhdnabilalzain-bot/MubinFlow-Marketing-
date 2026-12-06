import { z } from "zod";
import { IsoDate, Lang, Money, text } from "./primitives";
import {
  MarketingOwner,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import {
  MarketingLooseMeasure,
  marketingNotApplicableOr,
} from "./marketing-fields-b6b";
import { marketingArtifact } from "./marketing-envelope";

const Summary = marketingSection({
  stagingUrl: text(1, 300),
  liveUrl: text(1, 300),
  current: z.enum(["staging", "live"]),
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
    date: marketingKnown(IsoDate),
  })),
});

const Stack = marketingSection({
  platform: text(1, 200),
  why: marketingProse(500),
  yearlyUpkeep: marketingKnown(Money),
});

const Budget = z.strictObject({
  html: MarketingLooseMeasure,
  css: MarketingLooseMeasure,
  javascript: MarketingLooseMeasure,
  hero: MarketingLooseMeasure,
  fonts: MarketingLooseMeasure,
  thirdPartyRequests: z.number().int().min(0),
  total: MarketingLooseMeasure,
});

const Performance = marketingSection({
  budget: Budget,
  lab: z.strictObject({
    method: text(1, 200),
    date: IsoDate,
    lcp: MarketingLooseMeasure,
    interaction: marketingKnown(MarketingLooseMeasure),
    cls: z.number().min(0),
    weight: MarketingLooseMeasure,
    requests: z.number().int().min(0),
  }),
  fieldData: marketingKnown(marketingProse(500)),
});

const Accessibility = marketingSection({
  checksRun: marketingProse(800),
  defectsOpen: marketingProse(500),
  hreflang: text(1, 300),
  numeralStyle: z.enum(["western", "arabic-indic"]),
});

const Form = marketingSection({
  fields: marketingProse(500),
  hiddenFields: z.array(text(1, 60)),
  phoneFormat: marketingProse(500),
  spamControls: marketingProse(500),
  destination: marketingProse(500),
  owner: marketingKnown(MarketingOwner),
  failurePath: marketingProse(500),
  thankYou: marketingProse(500),
  conversionEvent: text(1, 60),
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
  serverSide: marketingNotApplicableOr(500),
  container: z.strictObject({
    id: marketingKnown(text(1, 80)),
    version: text(1, 120),
  }),
});

const Search = marketingSection({
  title: text(1, 200),
  description: text(1, 300),
  canonical: text(1, 200),
  robots: text(1, 200),
  sitemap: text(1, 200),
  schema: text(1, 200),
});

const Rollback = marketingSection({
  restorePoint: z.strictObject({
    where: text(1, 200),
    at: z.string().regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/),
  }),
  rollbackSteps: marketingProse(500),
  rollbackMinutes: z.number().min(0),
});

const Maintenance = marketingSection({
  owners: z.strictObject({
    domain: marketingKnown(MarketingOwner),
    hosting: marketingKnown(MarketingOwner),
    tags: marketingKnown(MarketingOwner),
    crm: marketingKnown(MarketingOwner),
  }),
  renewals: marketingTable(z.strictObject({
    item: text(1, 120),
    date: marketingKnown(IsoDate),
  })),
  handOverNotes: text(1, 300),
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
  experimentHooks: marketingNotApplicableOr(500),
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
