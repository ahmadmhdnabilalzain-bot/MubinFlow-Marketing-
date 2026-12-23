// `createCampaign` for Snapchat, from Snap's Ads API pages (read
// 2026-12-20): `POST adsapi.snapchat.com/v1/adaccounts/{id}/campaigns`
// and `POST /v1/campaigns/{id}/adsquads`, bodies `{"campaigns":[...]}`
// and `{"adsquads":[...]}`, money in micro-currency (a millionth of
// the unit), `status` PAUSED, the answer's `sub_request_status`. The
// plan is checked before any request (shape, caller's limit, UAE-only
// places), the account is read, then the campaign and one ad squad
// per audience are made paused. The total is the campaign's lifetime
// spend cap; the budget is split over the squads, rounded down, so
// the squads never add up to more than the plan. Ads and creatives
// need uploaded media and are not made here; `adsNotMade` says so.
import { randomUUID } from "node:crypto";
import { z } from "zod";
import {
  MarketingCampaignSpec, MarketingPlatformCampaign,
  type MarketingAudienceSpec,
} from "@payroll/contract";
import {
  marketingHolds, marketingIsKey, marketingOk, marketingParse,
  marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { isUuid, send, type Ans, type Json } from "./api";
import type { SnapCtx } from "./ctx";
import { once, type Steps } from "./ledger";
import { liveSession } from "./session";

const ADS = "https://adsapi.snapchat.com/v1";
const MONEY = /^\d{1,9}\.\d{2}$/, MICRO = 10_000, MAX_SQUADS = 10;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const gone = (m: string) => marketingRefuse("operation-not-offered", m);

/** `spec.platform.settings` of a Snapchat plan. */
export const SnapSettings = z.strictObject({
  adAccount: z.string().refine(isUuid), limit: z.string().regex(MONEY),
});
type Spec = ReturnType<typeof MarketingCampaignSpec.parse>;
type Bid = { strategy: string; cap: boolean };
type Made = { spec: Spec; acct: string; auds: MarketingAudienceSpec[];
  obj: { type: string; goal: string }; bid: Bid };

/** What the plan's objectives become; the rest need a pixel, a form,
 * an app or a chat that the plan has no place for. */
const OBJECTIVES: Record<string, { type: string; goal: string }> = {
  awareness: { type: "AWARENESS_AND_ENGAGEMENT", goal: "IMPRESSIONS" },
  "video-views": { type: "AWARENESS_AND_ENGAGEMENT",
    goal: "VIDEO_VIEWS" },
  traffic: { type: "TRAFFIC", goal: "SWIPES" },
};
const BIDS: Record<string, Bid | undefined> = {
  "lowest-cost": { strategy: "AUTO_BID", cap: false },
  "bid-cap": { strategy: "LOWEST_COST_WITH_MAX_BID", cap: true },
  "cost-cap": { strategy: "TARGET_COST", cap: true },
};
const UAE = ["ae", "uae", "united arab emirates"];
const cents = (m: string) => Number(m.replace(".", ""));
const micro = (m: string) => cents(m) * MICRO;

/** Everything that can be refused without a request. */
async function ready(ctx: SnapCtx, client: string, raw: unknown):
Ans<{ made: Made }> {
  const p = marketingParse(MarketingCampaignSpec, raw, "invalid-input");
  if (!p.ok) return p;
  const spec = p.value, c = spec.common;
  if (spec.client !== client) return marketingRefuse("client-mismatch",
    "that plan belongs to another client");
  if (spec.platform.platform !== "snapchat-ads") return gone(
    `${spec.platform.platform} is not Snapchat`);
  const s = marketingParse(SnapSettings, spec.platform.settings,
    "invalid-input");
  if (!s.ok) return s;
  const obj = OBJECTIVES[c.objective], bid = BIDS[c.bidding.strategy];
  if (!obj) return gone(`the objective "${c.objective}" needs a pixel, `
    + "form, app or chat the plan does not carry");
  if (!bid) return gone("manual bidding has no matching Snapchat strategy");
  if (bid.cap && !c.bidding.cap) return bad("this bidding needs a cap");
  if (cents(c.budget.amount) > cents(s.value.limit)
    || cents(c.total) > cents(s.value.limit)) return bad("the budget or "
    + "the total is above the limit the caller passed");
  if (c.audiences.length > MAX_SQUADS) return bad(
    `up to ${MAX_SQUADS} audiences`);
  if (new Set(c.audiences).size !== c.audiences.length) return bad(
    "an audience is listed twice");
  const a = await audiencesOf(ctx, client, c.audiences);
  return a.ok ? marketingOk({ made: { spec, acct: s.value.adAccount,
    auds: a.list, obj, bid } }) : a;
}

async function audiencesOf(ctx: SnapCtx, client: string, ids: string[]):
  Ans<{ list: MarketingAudienceSpec[] }> {
  const list: MarketingAudienceSpec[] = [];
  for (const id of ids) {
    const g = await ctx.o.store.get(client, "audience-spec", id);
    if (!g.ok) return marketingRefuse("not-found", "an audience of the "
      + "plan is not in the store");
    if (g.record.client !== client) return marketingRefuse(
      "client-mismatch", "an audience belongs to another client");
    const why = targetingOf(g.record);
    if ("why" in why) return gone(why.why);
    list.push(g.record);
  }
  return marketingOk({ list });
}

/** Snapchat targeting for an audience: UAE places, ages and the two
 * languages; interests need Snap's own segment ids, not offered. */
export function targetingOf(a: MarketingAudienceSpec):
{ spec: Json } | { why: string } {
  const t = a.targeting;
  if (a.source !== "targeting") return { why: `${a.source} audiences `
    + "are not offered for Snapchat plans" };
  if (t.interests.length) return { why: "interests need Snap segment "
    + "ids, which the plan does not carry" };
  if (t.locations.some((l) => !UAE.includes(l.toLowerCase()))) {
    return { why: "Snapchat plans reach the UAE only" };
  }
  const langs = t.languages.filter((l) => l === "en" || l === "ar");
  if (langs.length !== t.languages.length) return { why: "languages "
    + "are English and Arabic" };
  const demo = { ...(t.ageMin ? { min_age: String(t.ageMin) } : {}),
    ...(t.ageMax ? { max_age: String(t.ageMax) } : {}),
    ...(langs.length ? { languages: langs } : {}) };
  return { spec: { geos: [{ country_code: "ae" }], ...(Object.keys(demo)
    .length ? { demographics: [demo] } : {}) } };
}

const UNKNOWN = "outcome unknown: look at the account";
const unsure = (m: string) => m.startsWith("Snapchat gave no answer")
  || m.startsWith("Snapchat answered, try again")
  || m.startsWith("Snapchat's answer was not JSON");
/** Notes the call before it goes; a repeat that finds the note sends
 * nothing. Only a refusal that shows nothing was made clears it. */
async function sendOnce(st: Steps, name: string,
  f: () => Ans<{ json: Json }>) {
  const k = `sending:${name}`;
  if (st.get(k) === "1") return marketingRefuse("platform-error", UNKNOWN);
  await st.set(k, "1");
  const r = await f();
  if (!r.ok && !unsure(r.message)) await st.set(k, "0");
  return r;
}

/** The one thing made, from the answer's first row; it must be paused.
 * One that came back with another status is named by `live`. */
function madeOf(r: Json, list: string, one: string):
{ id: string; live?: string } | { why: string } {
  const row = r[list]?.[0];
  if (!row || String(row.sub_request_status).toUpperCase() !== "SUCCESS") {
    return { why: `Snapchat said: ${row?.sub_request_error_reason
      ?? "the item was not made"}`.slice(0, 300) };
  }
  const e = row[one];
  if (!isUuid(e?.id)) return { why: "Snapchat gave no id" };
  return e.status === "PAUSED" ? { id: e.id }
    : { id: e.id, live: String(e.status) };
}

async function make(ctx: SnapCtx, client: string, tok: string,
  st: Steps, name: string, url: string, list: string, one: string,
  body: Json): Ans<{ id: string }> {
  const have = st.get(name);
  if (have) return marketingOk({ id: have });
  const r = await sendOnce(st, name, () => send(ctx, { client,
    platform: "snapchat-ads" }, tok, { method: "POST", url,
    json: { [list]: [body] } }));
  if (!r.ok) return r;
  const m = madeOf(r.json, list, one);
  if ("why" in m) return marketingRefuse("platform-error", m.why);
  if (m.live !== undefined) {
    // Nothing may serve before phase 4 (4lh): one write pauses it.
    const p = await send(ctx, { client, platform: "snapchat-ads" }, tok,
      { method: "PUT", url, json: { [list]: [{ ...body, id: m.id,
        status: "PAUSED" }] } });
    const now = p.ok ? madeOf(p.json, list, one) : undefined;
    const held = now && !("why" in now) && now.live === undefined;
    return marketingRefuse("platform-error", "Snapchat said: the item "
      + `was ${m.live}, not paused; ` + (held ? "it was paused again"
      : "pausing it failed: look at the account now"));
  }
  await st.set(name, m.id);
  return marketingOk({ id: m.id });
}

async function accountOf(ctx: SnapCtx, client: string, tok: string,
  acct: string): Ans<{ currency: string }> {
  const r = await send(ctx, { client, platform: "snapchat-ads" }, tok,
    { method: "GET", url: `${ADS}/adaccounts/${acct}` });
  if (!r.ok) return r;
  const a = r.json.adaccounts?.[0]?.adaccount;
  if (a?.status !== "ACTIVE") return bad("the ad account is not active");
  if (typeof a.currency !== "string" || !/^[A-Z]{3}$/.test(a.currency)) {
    return marketingRefuse("platform-error",
      "Snapchat gave no currency for the ad account");
  }
  return a.currency === "AED" ? marketingOk({ currency: a.currency })
    : bad("the plan's money is in dirhams; the ad account is not");
}

function campaignBody(x: Made): Json {
  const c = x.spec.common, id = x.spec.id.slice(0, 8);
  return { name: `Campaign ${id}`, ad_account_id: x.acct,
    status: "PAUSED", buy_model: "AUCTION", creation_state: "PUBLISHED",
    start_time: c.schedule.start, end_time: c.schedule.end,
    objective_v2_properties: { objective_v2_type: x.obj.type },
    lifetime_spend_cap_micro: micro(c.total),
    ...(c.budget.per === "day" ? { daily_budget_micro:
      micro(c.budget.amount) } : {}) };
}

function squadBody(x: Made, a: MarketingAudienceSpec, campaign: string,
  targeting: Json): Json {
  const c = x.spec.common, n = x.auds.length;
  const share = Math.floor(micro(c.budget.amount) / n);
  const day = c.budget.per === "day";
  return { name: a.name.slice(0, 100), campaign_id: campaign,
    type: "SNAP_ADS", status: "PAUSED",
    placement_v2: { config: "AUTOMATIC" },
    optimization_goal: x.obj.goal, billing_event: "IMPRESSION",
    bid_strategy: x.bid.strategy, ...(x.bid.cap ? { bid_micro:
      micro(c.bidding.cap!) } : {}), targeting,
    start_time: c.schedule.start, end_time: c.schedule.end,
    delivery_constraint: day ? "DAILY_BUDGET" : "LIFETIME_BUDGET",
    ...(day ? { daily_budget_micro: share }
      : { lifetime_budget_micro: share }) };
}

async function build(ctx: SnapCtx, client: string, tok: string,
  st: Steps, x: Made): Ans<{ campaign: string; squads: string[] }> {
  const c = await make(ctx, client, tok, st, "campaign",
    `${ADS}/adaccounts/${x.acct}/campaigns`, "campaigns", "campaign",
    campaignBody(x));
  if (!c.ok) return c;
  const squads: string[] = [];
  for (const a of x.auds) {
    const t = targetingOf(a) as { spec: Json };
    const s = await make(ctx, client, tok, st, `squad:${a.id}`,
      `${ADS}/campaigns/${c.id}/adsquads`, "adsquads", "adsquad",
      squadBody(x, a, c.id, t.spec));
    if (!s.ok) return s;
    squads.push(s.id);
  }
  return marketingOk({ campaign: c.id, squads });
}

async function create(ctx: SnapCtx, client: string, st: Steps, x: Made) {
  const o = await liveSession(ctx, client);
  if (!o.ok) return o;
  const tok = o.session.access;
  const a = await accountOf(ctx, client, tok, x.acct);
  if (!a.ok) return a;
  const b = await build(ctx, client, tok, st, x);
  if (!b.ok) return b;
  const id = st.get("record") ?? randomUUID();
  await st.set("record", id);
  const t = await ctx.o.clock.now();
  const campaign = MarketingPlatformCampaign.parse({ id, client,
    platform: "snapchat-ads", platformCampaignIdData: b.campaign,
    spec: x.spec.id, total: x.spec.common.total, totalEnforced: true,
    state: "paused", createdAt: t.ok ? t.instant
      : "1970-01-01T00:00:00.000Z" });
  return marketingOk({ campaign, snapchat: { campaign: b.campaign,
    adSquads: b.squads, currency: a.currency, adsNotMade: x.spec.common
      .creative } });
}

/** Makes a paused campaign; a repeat with the key touches nothing. */
export async function createCampaign(ctx: SnapCtx, client: string,
  i: { idempotencyKey: string; spec: unknown }): Ans<object> {
  const r = await ready(ctx, client, i.spec);
  if (!r.ok) return r;
  return once(ctx, client, i.idempotencyKey, "createCampaign", i,
    (st) => create(ctx, client, st, r.made));
}

/** The paid door of the port: the worker capability and a key first. */
export function snapAds(ctx: SnapCtx):
Pick<MarketingConnector, "createCampaign"> {
  return { createCampaign: (async (cap: unknown, client: string,
    i: { idempotencyKey: string; spec: unknown }) => {
    if (!marketingHolds(cap, "worker")) return marketingRefuse(
      "not-permitted", "the action worker alone writes");
    if (!marketingIsKey(i?.idempotencyKey)) return bad("idempotency key");
    return createCampaign(ctx, client, i);
  }) as unknown as MarketingConnector["createCampaign"] };
}
