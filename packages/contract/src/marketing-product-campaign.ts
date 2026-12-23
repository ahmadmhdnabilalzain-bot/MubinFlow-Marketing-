// A campaign specification: a common part every platform shares and a
// platform part each adapter validates with its own schema later.
import { z } from "zod";
import { Money, Timestamp, text } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingPeriod } from "./marketing-fields";
import {
  MarketingClientId, MarketingAdPlatformId, MarketingFileRef,
  MarketingPlatformId,
} from "./marketing-product-ids";
import { boundedData } from "./marketing-product-ids";

const Targeting = z.strictObject({
  locations: z.array(text(1, 120)).min(1),
  ageMin: z.number().int().min(13).max(65).optional(),
  ageMax: z.number().int().min(13).max(65).optional(),
  languages: z.array(text(2, 10)),
  interests: z.array(text(1, 120)),
});

/** A group of people to reach. A customer list is a file reference,
 * never entries held here. */
export const MarketingAudienceSpec = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  platform: MarketingPlatformId,
  name: text(1, 120),
  source: z.enum(["targeting", "customer-list", "lookalike", "retarget"]),
  targeting: Targeting,
  listFile: MarketingFileRef.optional(),
  settings: z.record(z.string(), z.json()),
}).refine((a) => (a.source === "customer-list") === (a.listFile !== undefined),
{ message: "a customer list is a file reference, and only that",
  path: ["listFile"] }).refine((a) => a.targeting.ageMin === undefined
  || a.targeting.ageMax === undefined
  || a.targeting.ageMin <= a.targeting.ageMax,
{ message: "the youngest age is not above the oldest", path:
  ["targeting", "ageMin"] });
export type MarketingAudienceSpec = z.infer<typeof MarketingAudienceSpec>;

/** The parts of a campaign every platform has. */
export const MarketingCampaignCommon = z.strictObject({
  objective: z.enum([
    "awareness", "traffic", "engagement", "leads", "sales", "messages",
    "app-installs", "video-views",
  ]),
  budget: z.strictObject({
    amount: Money,
    per: z.enum(["day", "lifetime"]),
  }),
  total: Money,
  schedule: z.strictObject({ start: Timestamp, end: Timestamp }),
  audiences: z.array(MarketingId).min(1),
  placements: z.array(text(1, 80)).min(1),
  bidding: z.strictObject({
    strategy: z.enum(["lowest-cost", "cost-cap", "bid-cap", "manual"]),
    cap: Money.optional(),
  }),
  creative: z.array(MarketingId).min(1),
  tracking: z.strictObject({
    pixel: text(1, 80).optional(),
    conversion: text(1, 80).optional(),
    utm: z.record(z.string(), text(1, 120)),
  }),
});

const BANNED = ["budget", "dailyBudget", "total", "status", "schedule"];

/** Each adapter validates its own settings later; here, JSON values
 * that carry no money or status. An adapter must also refuse any
 * setting that changes budget or status. */
export const MarketingCampaignPlatformPart = z.strictObject({
  platform: MarketingAdPlatformId,
  settings: z.record(z.string(), z.json()).refine(
    (s) => !BANNED.some((k) => Object.hasOwn(s, k)),
    { message: "budget, total, status and schedule are in the common part" }),
});

/** A campaign as the engine specifies it: paused, with a total. */
export const MarketingCampaignSpec = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  period: MarketingPeriod,
  statusAtCreation: z.literal("paused"),
  common: MarketingCampaignCommon,
  platform: MarketingCampaignPlatformPart,
}).superRefine((c, ctx) => {
  const { budget, total, schedule } = c.common;
  if (Number(budget.amount) > Number(total)) {
    ctx.addIssue({ code: "custom", path: ["common", "budget", "amount"],
      message: "the budget is not above the total" });
  }
  if (Date.parse(schedule.end) <= Date.parse(schedule.start)) {
    ctx.addIssue({ code: "custom", path: ["common", "schedule", "end"],
      message: "the end is after the start" });
  }
});
export type MarketingCampaignSpec = z.infer<typeof MarketingCampaignSpec>;

/** A campaign as it exists on a platform: the record of what was made
 * from a specification, not the specification. `totalEnforced` is read
 * from the capability at creation. Key: its id. */
export const MarketingPlatformCampaign = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  platform: MarketingAdPlatformId,
  platformCampaignIdData: boundedData(200, "id"),
  spec: MarketingId,
  total: Money,
  totalEnforced: z.boolean(),
  state: z.enum(["paused", "active", "ended", "removed"]),
  createdAt: Timestamp,
});
export type MarketingPlatformCampaign =
  z.infer<typeof MarketingPlatformCampaign>;
