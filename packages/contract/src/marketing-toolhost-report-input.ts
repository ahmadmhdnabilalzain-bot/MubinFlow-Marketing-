// `social_report` and `spend_watch`: the inputs of the weekly social
// report and of the spend alarms. The caller and the client are the
// host's. The figures are worked out by code from the readings; a
// written report is only checked against them.
import { z } from "zod";
import { AdSpendRow } from "./ad-spend-row";
import { MarketingPlatform } from "./marketing-fields-b4b";
import { MarketingClientId } from "./marketing-product-ids";
import { MARKETING_RUNAWAY_ITEMS } from "./marketing-bounds";

/** The roles that may call each of these tools. */
export const MARKETING_REPORT_CALLERS = {
  social_report: ["social-media-manager", "marketing-analyst"],
  spend_watch: ["performance-lead", "ppc-specialist"],
} as const;

const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
// bound: id
const Id = z.string().min(1).max(100);

/** One figure as the written report states it. */
export const MarketingSocialClaimInput = z.strictObject({
  // bound: id
  platform: z.string().min(1).max(40),
  figure: z.enum(["reach", "views", "profileVisits", "likes", "comments",
    "shares", "saves", "interactions", "linkTaps", "followers"]),
  measure: z.enum(["total", "perDay", "daysRead", "base", "changePct"]),
  value: z.number().finite(),
});

/** `social_report`: a week; with claims, the written report is checked. */
export const MarketingSocialReportInput = z.strictObject({
  client: MarketingClientId,
  week: z.string().regex(/^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$/),
  platforms: z.array(MarketingPlatform).min(1),
  claims: z.array(MarketingSocialClaimInput).max(MARKETING_RUNAWAY_ITEMS)
    .optional(),
});
export type MarketingSocialReportInput =
  z.infer<typeof MarketingSocialReportInput>;

/** What was agreed for one campaign. */
export const MarketingSpendPlanInput = z.strictObject({
  campaignId: Id,
  currency: z.string().regex(/^[A-Z]{3}$/),
  totalBudget: z.number().nonnegative().optional(),
  startDate: Day, endDate: Day,
  dailyCap: z.number().nonnegative().optional(),
  lifetimeCap: z.number().nonnegative().optional(),
});

/** `spend_watch`: the plans and the day rows read from the platforms. */
export const MarketingSpendWatchInput = z.strictObject({
  client: MarketingClientId,
  plans: z.array(MarketingSpendPlanInput).min(1).max(MARKETING_RUNAWAY_ITEMS),
  rows: z.array(AdSpendRow).max(MARKETING_RUNAWAY_ITEMS),
  /** Alarms still open, as "kind/subject": not raised again. */
  open: z.array(z.string().max(200)) // bound: id, "kind/subject"
    .max(MARKETING_RUNAWAY_ITEMS).optional(), // bound: guard
});
export type MarketingSpendWatchInput =
  z.infer<typeof MarketingSpendWatchInput>;
