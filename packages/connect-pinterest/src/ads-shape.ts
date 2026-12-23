// The shape of a Pinterest campaign: the plan's settings, the
// targeting of an audience, and the three requests a plan makes. Split
// out of `ads-write.ts` with no change of behaviour.
import type { MarketingCampaignSpec } from "@payroll/contract";
import { z } from "zod";

const money = z.string().regex(/^\d{1,9}\.\d{2}$/);
/** `limit`: the most the caller allows for budget and total. */
export const Settings = z.strictObject({ limit: money,
  adAccountId: z.string().regex(/^\d{1,18}$/),
  /** Each creative id of the plan to the Pin it promotes. */
  pins: z.record(z.string(), z.string().regex(/^\d{1,25}$/)) });
export type Spec = ReturnType<typeof MarketingCampaignSpec.parse>;
export type Opts = z.infer<typeof Settings>;

export const micro = (m: string) => Number(m.replace(".", "")) * 10_000;
export const cents = (m: string) => Number(m.replace(".", ""));
const OBJECTIVE: Record<string, [string, string]> = {
  awareness: ["AWARENESS", "IMPRESSION"],
  traffic: ["CONSIDERATION", "CLICKTHROUGH"],
  engagement: ["CONSIDERATION", "CLICKTHROUGH"],
  "video-views": ["VIDEO_COMPLETION", "VIDEO_V_50_MRC"] };
const BID: Record<string, [string, boolean]> = {
  "lowest-cost": ["AUTOMATIC_BID", false], "cost-cap": ["TARGET_AVG", true],
  "bid-cap": ["MAX_BID", true] };
const PLACE: Record<string, string> = { "abu dhabi": "AE-AZ",
  ajman: "AE-AJ", fujairah: "AE-FU", sharjah: "AE-SH", dubai: "AE-DU",
  "ras al khaimah": "AE-RK", "umm al quwain": "AE-UQ", ae: "AE",
  uae: "AE", "united arab emirates": "AE" };
const AGES: [string, number, number][] = [["18-24", 18, 24],
  ["25-34", 25, 34], ["35-44", 35, 44], ["45-49", 45, 49],
  ["50-54", 50, 54], ["55-64", 55, 64], ["65+", 65, 200]];

/** The targeting of an audience, or why Pinterest cannot take it. */
export function target(a: { targeting: { locations: string[];
  ageMin?: number | undefined; ageMax?: number | undefined;
  interests: string[] } }): object | string {
  const geo = a.targeting.locations.map((l) => PLACE[l.toLowerCase()]);
  if (geo.some((g) => !g)) return "a place is not an emirate or the UAE";
  const { ageMin = 18, ageMax = 200, interests } = a.targeting;
  if (ageMin < 18) return "Pinterest's age groups start at 18";
  if (interests.length) return "interests need Pinterest interest ids, "
    + "which this release does not look up";
  return { GEO: geo, AGE_BUCKET: AGES.filter(([, lo, hi]) =>
    hi >= ageMin && lo <= ageMax).map(([b]) => b) };
}

export type Made = { campaign: object; enforced: boolean;
  groups: (cid: string) => object[]; ads: (gids: string[]) => object[] };
/** The three requests of a plan, or why the plan cannot be made. */
export function shape(spec: Spec, s: Opts,
  sets: { name: string; spec: object }[], acct: string): Made | string {
  const c = spec.common, obj = OBJECTIVE[c.objective];
  const bid = BID[c.bidding.strategy];
  if (!obj) return `the objective "${c.objective}" is not made here`;
  if (!bid || (bid[1] && !c.bidding.cap)) return "this bidding has no "
    + "match, or needs a cap";
  if (cents(c.budget.amount) > cents(s.limit) || cents(c.total)
    > cents(s.limit)) return "the budget or the total is above the limit"
    + " the caller passed";
  if (c.creative.some((x) => !s.pins[x])) return "each creative needs "
    + "its Pin in `pins`";
  if (sets.length * c.creative.length > 30) return "up to 30 ads";
  const day = c.budget.per === "day";
  return { enforced: !day, campaign: { ad_account_id: acct,
    name: `Campaign ${spec.id.slice(0, 8)}`, objective_type: obj[0],
    status: "PAUSED", is_campaign_budget_optimization: true,
    [day ? "daily_spend_cap" : "lifetime_spend_cap"]:
      micro(c.budget.amount),
    start_time: Math.floor(Date.parse(c.schedule.start) / 1000),
    end_time: Math.floor(Date.parse(c.schedule.end) / 1000) },
  groups: (cid) => sets.map((x) => ({ campaign_id: cid, name: x.name,
    status: "PAUSED", billable_event: obj[1], bid_strategy_type: bid[0],
    ...(bid[1] ? { bid_in_micro_currency: micro(c.bidding.cap!) } : {}),
    pacing_delivery_type: "STANDARD", targeting_spec: x.spec })),
  ads: (gids) => gids.flatMap((g) => c.creative.map((x) => ({
    ad_group_id: g, creative_type: "REGULAR", pin_id: s.pins[x]!,
    name: `Ad ${x.slice(0, 8)}`, status: "PAUSED" }))) };
}
