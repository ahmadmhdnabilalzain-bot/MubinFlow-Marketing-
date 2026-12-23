// What a TikTok plan must say and how it maps to Smart+: the settings,
// the objective goals, the targeting of an audience, and every refusal
// that needs no request. Split out of `ads-write.ts` with no change of
// behaviour (the way Meta keeps its own `ads-plan.ts`).
import { z } from "zod";
import {
  MarketingCampaignSpec, type MarketingAudienceSpec,
} from "@payroll/contract";
import { marketingOk, marketingParse, marketingRefuse }
  from "@payroll/marketing/marketing";
import type { Ans, Json } from "./api";
import type { TtCtx } from "./ctx";

export const MAX_GROUPS = 10, MAX_CREATIVES = 50;
const money = z.string().regex(/^\d{1,9}\.\d{2}$/);
const id = z.string().regex(/^\d{1,30}$/);

/** The UAE's location id (GeoNames 290557), LEDGER 4fq. */
export const UAE_LOCATION = "290557";

/** Settings of a TikTok plan; strict, so no status, budget or
 * schedule can be named here. */
export const TikTokSettings = z.strictObject({
  /** The most the caller allows for budget and total. */
  limit: money, advertiserId: id,
  /** TikTok's location ids: the UAE's and no other. */
  locationIds: z.array(z.literal(UAE_LOCATION)).min(1).max(1),
  /** Each creative id of the plan to the TikTok post it promotes. */
  posts: z.record(z.string(), id),
  identityType: z.enum(["AUTH_CODE", "TT_USER", "BC_AUTH_TT"]),
  identityId: z.string().regex(/^[A-Za-z0-9_-]{1,80}$/),
  identityBcId: id.optional(),
  adText: z.array(z.string().min(1).max(100)).max(5).optional(),
  callToAction: z.string().regex(/^[A-Z_]{2,40}$/).optional(),
  /** `sales` needs `landingUrl`; `leads` needs `pageId`. */
  landingUrl: z.string().regex(/^https:\/\/\S{4,300}$/).optional(),
  pageId: id.optional(),
});
type Settings = z.infer<typeof TikTokSettings>;
type Spec = ReturnType<typeof MarketingCampaignSpec.parse>;
type Goal = { campaign: Json; group: Json };
export type Made = { spec: Spec; s: Settings; targets: Json[]; goal: Goal;
  bid: Json; widened: string[] };
export const bad = (m: string) => marketingRefuse("invalid-input", m);
const gone = (m: string) => marketingRefuse("operation-not-offered", m);
const cents = (m: string) => Number(m.replace(".", ""));

/** The Smart+ objectives the plan's can be sent as. */
const GOALS: Record<string, Goal> = {
  sales: { campaign: { objective_type: "WEB_CONVERSIONS",
    sales_destination: "WEBSITE" }, group: { promotion_type: "WEBSITE",
    optimization_goal: "CONVERT" } },
  leads: { campaign: { objective_type: "LEAD_GENERATION" },
    group: { promotion_type: "LEAD_GENERATION",
      optimization_goal: "LEAD_GENERATION" } },
};
const AGES: [string, number, number][] = [["AGE_18_24", 18, 24],
  ["AGE_25_34", 25, 34], ["AGE_35_44", 35, 44], ["AGE_45_54", 45, 54],
  ["AGE_55_100", 55, 100]];

/** The bands a range of ages is sent as. */
const bandsOf = (lo: number, hi: number) =>
  AGES.filter(([, a1, a2]) => lo <= a2 && hi >= a1);
const span = (lo: number, hi: number) =>
  hi >= 100 ? `${lo} and over` : `${lo} to ${hi}`;

/** What to say for each audience whose ages the bands widen. */
export function widenedAges(list: MarketingAudienceSpec[]): string[] {
  return list.flatMap((a) => {
    const t = a.targeting;
    if (t.ageMin === undefined && t.ageMax === undefined) return [];
    const lo = t.ageMin ?? 18, hi = t.ageMax ?? 100;
    const b = bandsOf(lo, hi);
    const from = b[0]?.[1], to = b.at(-1)?.[2];
    if (from === undefined || to === undefined
      || (from === lo && to === hi)) return [];
    return [`audience "${a.name}": ages ${span(lo, hi)} were widened to `
      + `${span(from, to)}, the bands TikTok takes`];
  });
}

/** The group's targeting, or why the audience does not fit. */
export function targetingOf(a: MarketingAudienceSpec, loc: string[]) {
  const t = a.targeting;
  if (a.source !== "targeting") return gone("Smart+ ad groups here "
    + `take a targeting audience, not a ${a.source}`);
  if (t.interests.length) return bad("an audience's interests need "
    + "TikTok interest ids this plan does not carry");
  if (t.locations.length === 0 || t.locations.some((l) => l !== "AE")) {
    return bad("a location is not the UAE; only the UAE (AE) is served");
  }
  if ((t.ageMin ?? 18) < 18) return bad("ages under 18 are not "
    + "targeted");
  const spec: Json = { location_ids: loc, ...(t.languages.length
    ? { languages: t.languages } : {}) };
  if (t.ageMin === undefined && t.ageMax === undefined) {
    return marketingOk({ spec: { ...spec,
      targeting_optimization_mode: "AUTOMATIC",
      suggestion_audience_enabled: false } });
  }
  const lo = t.ageMin ?? 18, hi = t.ageMax ?? 100;
  return marketingOk({ spec: { ...spec,
    targeting_optimization_mode: "MANUAL",
    age_groups: bandsOf(lo, hi).map(([n]) => n) } });
}

/** Everything that can be refused without a request. */
export async function ready(ctx: TtCtx, client: string, raw: unknown):
Ans<{ made: Made }> {
  const p = marketingParse(MarketingCampaignSpec, raw, "invalid-input");
  if (!p.ok) return p;
  const spec = p.value;
  if (spec.client !== client) return marketingRefuse("client-mismatch",
    "that plan belongs to another client");
  if (spec.platform.platform !== "tiktok-ads") return gone(
    `${spec.platform.platform} is not a TikTok ad platform`);
  const s = marketingParse(TikTokSettings, spec.platform.settings,
    "invalid-input");
  if (!s.ok) return s;
  if (new Set(spec.common.audiences).size !== spec.common.audiences
    .length) return bad("an audience is listed twice");
  const why = judge(spec, s.value);
  if ("code" in why) return why;
  const auds = await audiencesOf(ctx, client, spec.common.audiences);
  if (!auds.ok) return auds;
  const targets: Json[] = [];
  for (const a of auds.list) {
    const t = targetingOf(a, s.value.locationIds);
    if (!t.ok) return t;
    targets.push(t.spec);
  }
  return marketingOk({ made: { spec, s: s.value, targets, ...why,
    widened: widenedAges(auds.list) } });
}

const DAY_MS = 86_400_000, DUBAI_MS = 4 * 3_600_000;
/** The calendar days in Dubai a schedule touches: a daily budget may
 * be spent in full on each, a part day included. */
const daysOf = (s: { start: string; end: string }) => {
  const day = (ms: number) => Math.floor((ms + DUBAI_MS) / DAY_MS);
  return day(Date.parse(s.end) - 1) - day(Date.parse(s.start)) + 1;
};

function judge(spec: Spec, s: Settings) {
  const c = spec.common, goal = GOALS[c.objective];
  if (!goal) return gone(`the objective "${c.objective}" has no `
    + "Smart+ mapping here: Smart+ takes sales (web conversions) and "
    + "leads (lead generation)");
  const sales = c.objective === "sales", b = c.bidding;
  if (sales ? !(c.tracking.pixel && c.tracking.conversion
    && s.landingUrl) : !s.pageId) return bad(sales ? "sales needs a "
    + "pixel, a conversion event and `landingUrl`" : "leads needs "
    + "`pageId`, the instant form");
  if (b.strategy !== "lowest-cost" && !(b.strategy === "cost-cap"
    && sales && b.cap)) return gone(`${b.strategy} bidding has no `
    + "Smart+ match for this objective");
  if (cents(c.budget.amount) > cents(s.limit) || cents(c.total)
    > cents(s.limit)) return bad("the budget or the total is above "
    + "the limit the caller passed");
  if (c.budget.per === "day" && cents(c.budget.amount)
    * daysOf(c.schedule) > cents(c.total)) return bad("the daily "
    + "budget over the schedule passes the total");
  if (c.audiences.length > MAX_GROUPS || c.creative.length
    > MAX_CREATIVES || c.creative.some((x) => !s.posts[x])) return bad(
    `up to ${MAX_GROUPS} audiences, and each of up to ${MAX_CREATIVES}`
    + " creatives needs its post in `posts`");
  return { goal, bid: b.strategy === "cost-cap" ? { bid_type:
    "BID_TYPE_CUSTOM", conversion_bid_price: Number(b.cap) }
    : { bid_type: "BID_TYPE_NO_BID" } };
}

async function audiencesOf(ctx: TtCtx, client: string, ids: string[]):
Ans<{ list: MarketingAudienceSpec[] }> {
  const list: MarketingAudienceSpec[] = [];
  for (const aid of ids) {
    const g = await ctx.o.store.get(client, "audience-spec", aid);
    if (!g.ok) return marketingRefuse("not-found", "an audience of "
      + "the plan is not in the store");
    if (g.record.client !== client) return marketingRefuse(
      "client-mismatch", "an audience belongs to another client");
    if (g.record.platform !== "tiktok") return gone("an audience of "
      + "the plan is not a TikTok audience");
    list.push(g.record);
  }
  return marketingOk({ list });
}
