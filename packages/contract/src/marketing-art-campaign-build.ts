import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingCount,
  MarketingGulfTime,
  MarketingOwner,
  MarketingRef,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { boundedText } from "./marketing-bounds";

const Account = marketingSection({
  platform: text(1, 80),
  accountName: text(1, 120),
  currency: z.literal("AED"),
  timeZone: boundedText(1, 60, "id"),
  trackingTemplate: text(1, 300),
  utmRules: text(1, 300),
  conversions: marketingTable(z.strictObject({
    action: text(1, 200),
    role: z.enum(["primary", "secondary"]),
  }), { min: 1 }),
  attribution: z.strictObject({
    setting: text(1, 120),
    windowDays: z.number().int().min(1),
  }),
  economics: z.strictObject({
    allowedCost: Money,
    basis: marketingProse(700),
  }),
});

const CampaignRow = z.strictObject({
  name: text(1, 160),
  objective: text(1, 120),
  statusAtUpload: z.literal("paused"),
  bidStrategy: text(1, 200),
  dailyBudget: Money,
  startDate: IsoDate,
  endDate: marketingOrNotApplicable(IsoDate),
  location: text(1, 120),
  locationOption: text(1, 200),
  language: text(1, 80),
  schedule: text(1, 120),
  devices: text(1, 120),
  expectedConversions: MarketingCount,
});

const Campaigns = marketingSection({
  campaigns: marketingTable(CampaignRow, { min: 1 }),
  /** The products the campaigns promote: each is held while out of
   * stock. */
  promotedProducts: z.array(text(1, 160)).min(1).optional(),
  budgetCheck: z.strictObject({
    dailyTotal: Money,
    totalForPeriod: Money,
    cap: Money,
    remaining: Money,
    note: text(1, 300),
  }),
}).superRefine((c, ctx) => {
  const cents = (m: string) => Math.round(Number(m) * 100);
  const sum = c.campaigns.reduce((n, r) => n + cents(r.dailyBudget), 0);
  if (sum !== cents(c.budgetCheck.dailyTotal)) {
    ctx.addIssue({
      code: "custom",
      path: ["budgetCheck", "dailyTotal"],
      message: "the daily budgets add up to the daily total",
    });
  }
});

const AdGroupRow = z.strictObject({
  name: text(1, 200),
  theme: text(1, 200),
  bidControl: text(1, 200),
  placements: text(1, 200),
  optimisationEvent: text(1, 200),
  attributionWindowDays: z.number().int().min(1),
});

const Keyword = z.strictObject({
  keyword: text(1, 120),
  matchTypes: z.array(z.enum(["exact", "phrase", "broad"])).min(1),
  keywordMapRow: text(1, 160),
  gloss: text(1, 120).optional(),
});

const Negative = z.strictObject({
  term: text(1, 80),
  matchType: z.enum(["exact", "phrase", "broad"]),
  level: z.enum(["account", "campaign", "ad-group"]),
  gloss: text(1, 120).optional(),
});

const Targeting = marketingSection({
  keywords: marketingTable(Keyword, { min: 1 }),
  negatives: marketingTable(Negative),
  broadMatch: z.strictObject({
    used: z.boolean(),
    rule: text(1, 300),
  }),
  audiences: marketingOrNotApplicable(text(1, 300)),
  exclusions: text(1, 300),
});

const Copy = z.strictObject({
  text: text(1, 200),
  characters: z.number().int().min(1),
});

const Ad = z.strictObject({
  language: z.enum(["en", "ar"]),
  finalUrl: z.url(),
  headlines: marketingTable(Copy, { min: 1 }),
  descriptions: marketingTable(Copy, { min: 1 }),
  assets: marketingOrNotApplicable(z.array(MarketingRef).min(1)),
  callToAction: text(1, 120),
  copy: MarketingRef,
});

const AdsSection = marketingSection({
  ads: marketingTable(Ad, { min: 1 }),
  messageMatch: z.strictObject({
    repeats: marketingProse(500),
    claimsChecked: marketingProse(300),
  }),
});

const Extension = z.strictObject({
  kind: z.enum(
    ["sitelink", "callout", "call", "location", "price", "lead-form"]),
  text: text(1, 200),
  url: marketingOrNotApplicable(z.url()),
});

const Check = z.strictObject({
  item: text(1, 200),
  testDate: IsoDate,
  tester: MarketingOwner,
  result: text(1, 300),
  evidence: text(1, 200),
});

const Policy = marketingSection({
  sector: text(1, 120),
  restrictedTerms: text(1, 200),
  permits: marketingOrNotApplicable(text(1, 300)),
});

const Launch = marketingSection({
  goLive: MarketingGulfTime,
  releaseNeeded: MarketingOwner,
  checksAtHours: z.array(z.number().int().min(1)).min(1),
  stopRules: marketingTable(z.strictObject({
    trigger: text(1, 300),
    safeStop: text(1, 300),
  }), { min: 1 }),
  seasonalRule: marketingProse(500),
});

/** The body of a campaign build sheet, one key per template section. */
export const MarketingCampaignBuildBody = z.strictObject({
  accountSettings: Account,
  campaignTable: Campaigns,
  adGroupOrAdSetTable: marketingTable(AdGroupRow, { min: 1 }),
  targetingDetail: Targeting,
  ads: AdsSection,
  extensionsAndAssets: marketingTable(Extension, { min: 1 }),
  trackingVerification: marketingTable(Check, { min: 1 }),
  policyReview: Policy,
  launchConditions: Launch,
});
export type MarketingCampaignBuildBody =
  z.infer<typeof MarketingCampaignBuildBody>;

/** The whole campaign build sheet: frame and body. */
export const MarketingCampaignBuild =
  marketingArtifact("campaign-build", MarketingCampaignBuildBody);
export type MarketingCampaignBuild = z.infer<typeof MarketingCampaignBuild>;

/** Template heading -> body key. */
export const MARKETING_CAMPAIGN_BUILD_SECTIONS = {
  "Account settings": "accountSettings",
  "Campaign table": "campaignTable",
  "Ad group or ad set table": "adGroupOrAdSetTable",
  "Targeting detail": "targetingDetail",
  "Ads": "ads",
  "Extensions and assets": "extensionsAndAssets",
  "Tracking verification": "trackingVerification",
  "Policy review": "policyReview",
  "Launch conditions": "launchConditions",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_CAMPAIGN_BUILD_HEADER = [] as const;
