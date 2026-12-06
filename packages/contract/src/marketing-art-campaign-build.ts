import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingOwner,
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
  platformAndAccount: text(1, 200),
  currency: z.literal("AED"),
  timeZone: text(1, 60),
  trackingTemplate: marketingProse(500),
  attribution: marketingProse(600),
});

const CampaignRow = z.strictObject({
  name: text(1, 160),
  dailyBudget: Money,
  settings: marketingProse(600),
});

const AdGroupRow = z.strictObject({
  name: text(1, 200),
  theme: text(1, 200),
});

const Verification = marketingSection({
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
  conditions: marketingTable(marketingProse(900), { min: 1 }),
});

/** The body of a campaign build sheet, one key per template section. */
export const MarketingCampaignBuildBody = z.strictObject({
  accountSettings: Account,
  campaignTable: marketingTable(CampaignRow, { min: 1 }),
  adGroupOrAdSetTable: marketingTable(AdGroupRow, { min: 1 }),
  targetingDetail: marketingTable(marketingProse(900), { min: 1 }),
  ads: marketingTable(marketingProse(1800), { min: 1 }),
  extensionsAndAssets: marketingTable(marketingProse(500), { min: 1 }),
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
