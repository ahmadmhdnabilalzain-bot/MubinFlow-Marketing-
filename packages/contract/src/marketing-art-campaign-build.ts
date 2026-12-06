import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingOwner,
  MarketingRef,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import {
  MarketingClock,
  marketingOrNotApplicable,
} from "./marketing-fields-b6a";
import { marketingArtifact } from "./marketing-envelope";

const Account = marketingSection({
  platform: text(1, 80),
  accountName: text(1, 120),
  currency: z.literal("AED"),
  timeZone: text(1, 60),
  trackingTemplate: text(1, 300),
  utmRules: text(1, 300),
  attribution: text(1, 300),
  conversions: marketingTable(z.strictObject({
    action: text(1, 200),
    primary: z.boolean(),
  }), { min: 1 }),
});

const CampaignRow = z.strictObject({
  name: text(1, 160),
  objective: text(1, 120),
  statusAtUpload: z.enum(["paused", "enabled"]),
  bidStrategy: text(1, 200),
  dailyBudget: Money,
  startDate: IsoDate,
  endDate: marketingKnown(IsoDate),
  locations: text(1, 200),
  locationOption: text(1, 120),
  languages: z.array(z.enum(["en", "ar"])).min(1),
  schedule: text(1, 120),
  devices: text(1, 120),
});

const AdGroupRow = z.strictObject({
  name: text(1, 200),
  theme: text(1, 200),
  bidControl: text(1, 200),
  placements: text(1, 200),
  optimisationEvent: text(1, 200),
  attributionWindow: text(1, 120),
});

const Keyword = z.strictObject({
  keyword: text(1, 120),
  matchTypes: z.array(z.enum(["exact", "phrase", "broad"])).min(1),
  sourceRow: text(1, 160),
});

const Negative = z.strictObject({
  term: text(1, 80),
  level: z.enum(["account", "campaign", "ad-group"]),
});

const Targeting = marketingSection({
  keywords: marketingTable(Keyword, { min: 1 }),
  negatives: marketingTable(Negative),
  audiences: marketingOrNotApplicable(text(1, 300)),
  exclusions: marketingOrNotApplicable(text(1, 300)),
});

const Copy = z.strictObject({
  text: text(1, 200),
  characters: z.number().int().min(1),
});

const Ad = z.strictObject({
  language: z.enum(["en", "ar"]),
  finalUrl: marketingKnown(z.url()),
  headlines: marketingTable(Copy, { min: 1 }),
  descriptions: marketingTable(Copy, { min: 1 }),
  assets: z.array(text(1, 120)),
  pins: z.array(text(1, 120)),
  callToAction: text(1, 120),
  copy: MarketingRef,
});

const Extension = z.strictObject({
  kind: z.enum(
    ["sitelink", "callout", "call", "location", "price", "lead-form"]),
  text: text(1, 200),
  url: marketingKnown(z.url()),
});

const Verification = marketingSection({
  tag: text(1, 120),
  event: text(1, 300),
  testDate: IsoDate,
  tester: MarketingOwner,
  evidence: marketingProse(700),
});

const Policy = marketingSection({
  sector: text(1, 120),
  restrictedTerms: text(1, 200),
  permits: marketingOrNotApplicable(text(1, 300)),
});

const Launch = marketingSection({
  goLiveDate: IsoDate,
  goLiveTime: MarketingClock,
  guardrails: text(1, 300),
  releaser: MarketingOwner,
  checksAtHours: z.array(z.number().int().min(1)).min(1),
  stopRule: marketingProse(700),
});

/** The body of a campaign build sheet, one key per template section. */
export const MarketingCampaignBuildBody = z.strictObject({
  accountSettings: Account,
  campaignTable: marketingTable(CampaignRow, { min: 1 }),
  adGroupOrAdSetTable: marketingTable(AdGroupRow, { min: 1 }),
  targetingDetail: Targeting,
  ads: marketingTable(Ad, { min: 1 }),
  extensionsAndAssets: marketingTable(Extension, { min: 1 }),
  trackingVerification: Verification,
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
