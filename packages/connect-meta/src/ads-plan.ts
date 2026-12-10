// What a campaign plan must say for Meta, read from the plan's
// platform settings, and how the common part maps to Meta's words.
// Pages (read 2026-12-07): Ad Campaign Group reference (objective,
// special_ad_categories, bid_strategy, spend_cap, status), Ad Set
// (ad-campaign) reference, Special Ad Categories and Basic Targeting
// (developers.facebook.com/docs/marketing-api/audiences/...).
import type { MarketingCampaignSpec } from "@payroll/contract";
import { z } from "zod";
import { Destination } from "./ads-goal";

/** The categories the Campaign page lists today. */
export const CATEGORIES = ["NONE", "EMPLOYMENT", "HOUSING", "CREDIT",
  "ISSUES_ELECTIONS_POLITICS", "ONLINE_GAMBLING_AND_GAMING",
  "FINANCIAL_PRODUCTS_SERVICES"] as const;
/** The categories whose targeting the Special Ad Categories page
 * restricts (age 18 to 65+, no interests, no lookalikes). */
export const RESTRICTED = ["EMPLOYMENT", "HOUSING", "CREDIT",
  "FINANCIAL_PRODUCTS_SERVICES"];

const money = z.string().regex(/^\d{1,9}\.\d{2}$/);
const word = z.string().regex(/^[A-Z][A-Z_]{1,40}$/);
const post = z.string().regex(/^\d{1,30}_\d{1,30}$/);

/** The fields shared by a plan's settings and a boost's `meta`. */
const Base = {
  /** The most the caller allows for budget and total, in the
   * account's own currency. */
  limit: money,
  /** Required: a category, or `NONE` alone. */
  specialAdCategories: z.array(z.enum(CATEGORIES)).min(1).max(7),
  specialAdCategoryCountries: z.array(z.string().regex(/^[A-Z]{2}$/))
    .max(20).optional(),
  optimizationGoal: word, billingEvent: word,
};

/** Settings of a Meta campaign plan (`spec.platform.settings`). */
export const MetaSettings = z.strictObject({
  ...Base,
  /** Optional for leads, sales, messages and app installs, where the
   * objective fixes them; refused when it does not fit. */
  optimizationGoal: word.optional(), billingEvent: word.optional(),
  /** Each creative id of the plan to the Facebook post it promotes
   * (`pageId_postId`); not needed where the ads are made from words. */
  posts: z.record(z.string(), post).default({}),
  /** Where people go: required for leads, sales, messages, apps. */
  destination: Destination.optional(),
});
export type MetaSettings = z.infer<typeof MetaSettings>;

/** What a boost must add, since the port gives it no more than a
 * post and money: where, for how long, and under which category. */
export const BoostMeta = z.strictObject({
  ...Base,
  countries: z.array(z.string().regex(/^[A-Z]{2}$/)).min(1).max(20),
  days: z.number().int().min(1).max(90),
  objective: z.enum(["awareness", "traffic", "engagement"]),
});
export type BoostMeta = z.infer<typeof BoostMeta>;

/** `NONE` stands alone; nothing else is checked here. */
export function categoriesOk(c: readonly string[]): string | undefined {
  if (c.includes("NONE") && c.length > 1) return "NONE stands alone";
  return new Set(c).size === c.length ? undefined : "a category twice";
}

/** `leads`, `sales`, `messages` and `app-installs` are mapped by
 * `ads-goal.ts`, from the destination the plan carries. */
const OBJECTIVES: Record<string, string> = { awareness:
  "OUTCOME_AWARENESS", traffic: "OUTCOME_TRAFFIC", engagement:
  "OUTCOME_ENGAGEMENT", leads: "OUTCOME_LEADS", sales: "OUTCOME_SALES",
  messages: "OUTCOME_ENGAGEMENT", "app-installs":
  "OUTCOME_APP_PROMOTION" };
/** Meta's objective for the plan's, or why there is none. */
export const objectiveOf = (o: string): string | undefined =>
  OBJECTIVES[o];

/** Campaign-level bidding: Meta's `bid_strategy`, and whether each
 * ad set needs a `bid_amount`. `manual` has no match on the pages. */
export function biddingOf(b: MarketingCampaignSpec["common"]["bidding"]):
{ strategy: string; needsCap: boolean } | undefined {
  if (b.strategy === "lowest-cost") return { strategy:
    "LOWEST_COST_WITHOUT_CAP", needsCap: false };
  if (b.strategy === "cost-cap") return { strategy: "COST_CAP",
    needsCap: true };
  if (b.strategy === "bid-cap") return { strategy:
    "LOWEST_COST_WITH_BID_CAP", needsCap: true };
  return undefined;
}
