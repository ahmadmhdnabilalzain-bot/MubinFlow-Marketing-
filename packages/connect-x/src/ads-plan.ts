// How an X campaign is planned: the plan's settings, the ids of its
// places, the campaign and ad groups it makes, and a lowering. Split
// out of `ads-write.ts` with no change of behaviour.
import { MarketingCampaignSpec } from "@payroll/contract";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { z } from "zod";
import { call, type Open } from "./ads-sign";
import type { XCtx } from "./ctx";

export const bad = (m: string) => marketingRefuse("invalid-input", m);
const money = z.string().regex(/^\d{1,9}\.\d{2}$/);
const word = z.string().regex(/^[a-z0-9]{1,20}$/);
/** `limit`: the most the caller allows for budget and total. */
export const Settings = z.strictObject({ limit: money, accountId: word,
  fundingInstrumentId: word,
  /** Each creative id of the plan to the Post it promotes. */
  tweets: z.record(z.string(), z.string().regex(/^\d{1,19}$/)) });
export type Spec = ReturnType<typeof MarketingCampaignSpec.parse>;

export const micro = (m: string) => Number(m.replace(".", "")) * 10_000;
export const cents = (m: string) => Number(m.replace(".", ""));
const OBJ: Record<string, string> = { awareness: "REACH", traffic:
  "WEBSITE_CLICKS", engagement: "ENGAGEMENTS", "video-views":
  "VIDEO_VIEWS" };
const BID: Record<string, string> = { "lowest-cost": "AUTO",
  "cost-cap": "TARGET", "bid-cap": "MAX" };
const COUNTRY = ["ae", "uae", "united arab emirates"];

export type Set1 = { name: string; places: string[] };
/** The ids X gives the places of the plan, or why one has none. */
export async function places(ctx: XCtx, client: string, o: Open, spec: Spec) {
  const sets: { name: string; ids: string[] }[] = [];
  for (const id of spec.common.audiences) {
    const g = await ctx.o.store.get(client, "audience-spec", id);
    if (!g.ok || g.record.client !== client) return marketingRefuse(
      "not-found", "an audience of the plan is not in the store");
    const t = g.record.targeting;
    if (t.ageMin !== undefined || t.ageMax !== undefined) return bad(
      "X takes one age group for each ad group, and its values are not "
      + "on the pages read; the audience carries an age range");
    if (t.interests.length) return bad("interests need X interest ids, "
      + "which this release does not look up");
    const ids = await lookup(ctx, client, o, t.locations);
    if (!ids.ok) return ids;
    sets.push({ name: g.record.name, ids: ids.ids });
  }
  return marketingOk({ sets });
}

async function lookup(ctx: XCtx, client: string, o: Open, ps: string[]) {
  const ids: string[] = [];
  for (const p of ps) {
    const c = COUNTRY.includes(p.toLowerCase());
    const r = await call(ctx, client, o, "GET",
      "targeting_criteria/locations", { country_code: "AE",
        location_type: c ? "COUNTRIES" : "REGIONS",
        q: c ? "United Arab Emirates" : p });
    if (!r.ok) return r;
    const hit = (r.json.data as { name?: string; targeting_value?:
      string }[] | undefined)?.find((x) => String(x.name).toLowerCase()
      === (c ? "united arab emirates" : p.toLowerCase()));
    if (!hit?.targeting_value) return bad(`"${p}" is not a place X `
      + "can target in the UAE");
    ids.push(hit.targeting_value);
  }
  return marketingOk({ ids });
}

export type Plan = { camp: Record<string, string>; items: Record<string,
  string>[]; tweets: string[] };
export function plan(spec: Spec, s: z.infer<typeof Settings>,
  sets: Set1[] | { name: string }[]): Plan | string {
  const c = spec.common, obj = OBJ[c.objective], bid = BID[
    c.bidding.strategy];
  if (!obj) return `the objective "${c.objective}" is not made here`;
  if (!bid || (bid !== "AUTO" && !c.bidding.cap)) return "this bidding "
    + "has no match, or needs a cap";
  if ((bid === "MAX" && ["REACH", "FOLLOWERS"].includes(obj))
    || (bid === "TARGET" && !["REACH", "WEBSITE_CLICKS"].includes(obj))) {
    return `${c.bidding.strategy} is not offered for ${obj} on X`;
  }
  if (cents(c.budget.amount) > cents(s.limit) || cents(c.total)
    > cents(s.limit)) return "the budget or the total is above the limit"
    + " the caller passed";
  if (c.creative.some((x) => !s.tweets[x])) return "each creative "
    + "needs its Post in `tweets`";
  const day = c.budget.per === "day";
  return { camp: { name: `Campaign ${spec.id.slice(0, 8)}`,
    funding_instrument_id: s.fundingInstrumentId, entity_status:
      "PAUSED", start_time: c.schedule.start, end_time: c.schedule.end,
    total_budget_amount_local_micro: String(micro(c.total)),
    ...(day ? { daily_budget_amount_local_micro:
      String(micro(c.budget.amount)) } : {}) },
  items: sets.map((x) => ({ name: x.name, objective: obj,
    product_type: "PROMOTED_TWEETS", placements: "ALL_ON_TWITTER",
    entity_status: "PAUSED", bid_strategy: bid,
    ...(bid !== "AUTO" ? { bid_amount_local_micro:
      String(micro(c.bidding.cap!)) } : {}) })),
  tweets: c.creative.map((x) => s.tweets[x]!) };
}

/** The fields to change, or the reason none may be. */
export function lowered(now: Record<string, unknown>, spec: Spec, was: string):
  Record<string, string> | string {
  const day = spec.common.budget.per === "day";
  const key = "daily_budget_amount_local_micro";
  const tot = "total_budget_amount_local_micro";
  if (day !== (Number(now[key]) > 0)) return "the kind of budget "
    + "cannot change";
  const b = micro(spec.common.budget.amount), t = micro(spec.common.total);
  if (cents(spec.common.total) > cents(was) || t > Number(now[tot])
    || (day && b > Number(now[key]))) return "raising is not done here: "
    + "an update only lowers";
  return { ...(day && b < Number(now[key]) ? { [key]: String(b) } : {}),
    ...(t < Number(now[tot]) ? { [tot]: String(t) } : {}) };
}
