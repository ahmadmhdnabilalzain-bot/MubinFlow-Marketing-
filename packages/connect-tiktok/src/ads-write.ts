// `createCampaign` for TikTok's Upgraded Smart+ interfaces (pages read
// 2026-12-20, business-api.tiktok.com/portal/docs, v1.3): POST
// /open_api/v1.3/smart_plus/{campaign,adgroup,ad}/create/ and GET
// /advertiser/info/, token in the `Access-Token` header, answers
// `{ code, message, data }` (0 is done). Every create sends
// `operation_status: "DISABLE"`; no status call exists here. A plan is
// refused without a request when its shape, objective, limit,
// schedule or audiences do not fit; then the account is read; then the
// campaign, a group for each audience and an ad for each group are
// made. The ad page showed no path or answer fields: its path and id
// field follow the two pages beside it.
import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import {
  MarketingCampaignSpec, MarketingPlatformCampaign,
  type MarketingAudienceSpec,
} from "@payroll/contract";
import {
  marketingHolds, marketingIsKey, marketingOk, marketingParse,
  marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { scrub, type Ans, type Json } from "./api";
import type { TtCtx } from "./ctx";
import { DEFAULT_MAX_BYTES, parseTikTok } from "./http";
import { once, type Steps } from "./ledger";
import { nowMs, openSession } from "./session";

export const ADS_V13 = "https://business-api.tiktok.com/open_api/v1.3";
export const MAX_GROUPS = 10, MAX_CREATIVES = 50;
const money = z.string().regex(/^\d{1,9}\.\d{2}$/);
const id = z.string().regex(/^\d{1,30}$/);

/** Settings of a TikTok plan; strict, so no status, budget or
 * schedule can be named here. */
export const TikTokSettings = z.strictObject({
  /** The most the caller allows for budget and total. */
  limit: money, advertiserId: id,
  /** TikTok's location ids, from its targeting search. */
  locationIds: z.array(id).min(1).max(20),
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
type Made = { spec: Spec; s: Settings; targets: Json[]; goal: Goal;
  bid: Json };
const bad = (m: string) => marketingRefuse("invalid-input", m);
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

/** The group's targeting, or why the audience does not fit. */
function targetingOf(a: MarketingAudienceSpec, loc: string[]) {
  const t = a.targeting;
  if (a.source !== "targeting") return gone("Smart+ ad groups here "
    + `take a targeting audience, not a ${a.source}`);
  if (t.interests.length) return bad("an audience's interests need "
    + "TikTok interest ids this plan does not carry");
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
    targeting_optimization_mode: "MANUAL", age_groups: AGES
      .filter(([, a1, a2]) => lo <= a2 && hi >= a1).map(([n]) => n) } });
}

/** Everything that can be refused without a request. */
async function ready(ctx: TtCtx, client: string, raw: unknown):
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
  return marketingOk({ made: { spec, s: s.value, targets, ...why } });
}

const daysOf = (s: { start: string; end: string }) => Math.max(1,
  Math.ceil((Date.parse(s.end) - Date.parse(s.start)) / 86_400_000));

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

/** The request and its JSON answer; the token goes in one header. */
async function exchange(ctx: TtCtx, token: string, method: "GET" | "POST",
  path: string, payload: Json) {
  const get = method === "GET";
  const url = `${ADS_V13}${path}${get ? `?${new URLSearchParams(payload)
  }` : ""}`;
  const res = await ctx.http({ method, url, maxBytes: ctx.o.maxBytes
    ?? DEFAULT_MAX_BYTES, headers: { "access-token": token,
    accept: "application/json", ...(get ? {} : { "content-type":
      "application/json" }) }, ...(get ? {} : { body: new TextEncoder()
    .encode(JSON.stringify(payload)) }) });
  return { status: res.status, j: parseTikTok(new TextDecoder()
    .decode(res.body)) as Json };
}

/** One call. TikTok's own answer begins "TikTok said:"; no answer
 * (or one that cannot be read) does not. */
async function call(ctx: TtCtx, client: string, token: string,
  method: "GET" | "POST", path: string, payload: Json):
  Ans<{ data: Json }> {
  const key = `${client}|ads|${path}`, until = ctx.blocked.get(key);
  const at = await nowMs(ctx);
  if (until !== undefined && at !== undefined && at < until) {
    return marketingRefuse("rate-limited", "TikTok asked us to wait; "
      + `come back after ${new Date(until).toISOString()}.`);
  }
  ctx.known.add(token);
  let x;
  try { x = await exchange(ctx, token, method, path, payload); } catch (e) {
    return marketingRefuse("platform-error", scrub("TikTok gave no "
      + `answer: ${(e as Error).message}`, ctx.known));
  }
  const said = scrub(`TikTok said: HTTP ${x.status} ${x.j.code ?? ""} `
    + `${x.j.message ?? ""}`.trim().slice(0, 300), ctx.known);
  if (x.status === 429 || x.j.code === 40100) {
    ctx.blocked.set(key, (at ?? 0) + 60_000);
    return marketingRefuse("rate-limited", `${said}. Come back soon.`);
  }
  if ([40102, 40104, 40105].includes(x.j.code)) return marketingRefuse(
    "token-lapsed", said);
  return x.status >= 400 || x.j.code !== 0 ? marketingRefuse(
    "platform-error", said) : marketingOk({ data: x.j.data ?? {} });
}

/** Notes a request before sending it; a repeat that finds no answer
 * noted sends nothing: the outcome is unknown. */
async function sendOnce(st: Steps, name: string, f: () => Ans<{
  data: Json }>) {
  const k = `sending:${name}`;
  if (st.get(k) === "1") return marketingRefuse("platform-error",
    "outcome unknown: look at the account");
  await st.set(k, "1");
  const r = await f();
  if (r.ok || r.message.startsWith("TikTok said:")) await st.set(k, "0");
  return r;
}

/** TikTok's `request_id`: a 63-bit number, fixed for a key and step. */
const requestId = (client: string, key: string, name: string) =>
  String(createHash("sha256").update(`${client}|${key}|${name}`)
    .digest().readBigUInt64BE() & ((1n << 63n) - 1n));
const stamp = (iso: string) => iso.slice(0, 19).replace("T", " ");

/** The account must be enabled; its currency is kept for the answer. */
async function account(ctx: TtCtx, client: string, token: string,
  adv: string): Ans<{ currency: string }> {
  const r = await call(ctx, client, token, "GET", "/advertiser/info/", {
    advertiser_ids: JSON.stringify([adv]),
    fields: JSON.stringify(["advertiser_id", "status", "currency"]) });
  if (!r.ok) return r;
  const a = r.data.list?.[0];
  if (a?.status !== "STATUS_ENABLE") return bad("the ad account is not "
    + `enabled (${a?.status ?? "not read"})`);
  return /^[A-Z]{3}$/.test(a.currency) ? marketingOk({
    currency: a.currency }) : marketingRefuse("platform-error",
    "TikTok's account answer has no currency");
}

type Run = { ctx: TtCtx; client: string; token: string; key: string;
  st: Steps; x: Made };

/** One create: skipped when its id is already noted by an earlier try. */
async function step(r: Run, name: string, path: string, body: Json,
  field: string[]): Ans<{ id: string }> {
  const have = r.st.get(`id:${name}`);
  if (have) return marketingOk({ id: have });
  const out = await sendOnce(r.st, name, () => call(r.ctx, r.client,
    r.token, "POST", path, { advertiser_id: r.x.s.advertiserId,
      operation_status: "DISABLE", ...body }));
  if (!out.ok) return out;
  const got = field.map((f) => out.data[f]).find((v) => /^\d{1,30}$/
    .test(String(v)));
  if (got === undefined) return marketingRefuse("platform-error",
    "TikTok's answer carries no id for what was made");
  await r.st.set(`id:${name}`, String(got));
  return marketingOk({ id: String(got) });
}

function groupBody(r: Run, i: number, camp: string, spec: Json): Json {
  const { spec: p, goal, bid } = r.x, c = p.common, t = c.tracking;
  return { request_id: requestId(r.client, r.key, `g${i}`),
    campaign_id: camp, adgroup_name: `Group ${p.id.slice(0, 8)}-${i}`,
    ...goal.group, ...(c.objective === "sales" ? { pixel_id: t.pixel,
      optimization_event: t.conversion } : {}), ...bid,
    billing_event: "OCPM", targeting_spec: spec, schedule_type:
      "SCHEDULE_START_END", schedule_start_time: stamp(c.schedule.start),
    schedule_end_time: stamp(c.schedule.end) };
}

function adBody(r: Run, i: number, group: string): Json {
  const { spec, s } = r.x;
  return { adgroup_id: group, ad_name: `Ad ${spec.id.slice(0, 8)}-${i}`,
    creative_list: spec.common.creative.map((cid) => ({ creative_info: {
      ad_format: "SINGLE_VIDEO", tiktok_item_id: s.posts[cid],
      identity_type: s.identityType, identity_id: s.identityId,
      ...(s.identityBcId ? { identity_authorized_bc_id: s.identityBcId }
        : {}) } })),
    ...(s.adText ? { ad_text_list: s.adText.map((ad_text) => ({
      ad_text })) } : {}), ...(s.callToAction ? { call_to_action_list:
      [{ call_to_action: s.callToAction }] } : {}),
    ...(s.landingUrl ? { landing_page_url_list: [{ landing_page_url:
      s.landingUrl }] } : {}), ...(s.pageId ? { page_list: [{
      page_id: s.pageId }] } : {}) };
}

async function build(r: Run) {
  const { spec, goal } = r.x, c = spec.common;
  const camp = await step(r, "c", "/smart_plus/campaign/create/", {
    request_id: requestId(r.client, r.key, "c"), ...goal.campaign,
    campaign_name: `Campaign ${spec.id.slice(0, 8)}`,
    budget_optimize_on: true, budget_mode: c.budget.per === "day"
      ? "BUDGET_MODE_DAY" : "BUDGET_MODE_TOTAL",
    budget: Number(c.budget.amount) }, ["campaign_id"]);
  if (!camp.ok) return camp;
  const groups: string[] = [], ads: string[] = [];
  for (const [i, t] of r.x.targets.entries()) {
    const g = await step(r, `g${i}`, "/smart_plus/adgroup/create/",
      groupBody(r, i, camp.id, t), ["adgroup_id"]);
    if (!g.ok) return g;
    const ad = await step(r, `a${i}`, "/smart_plus/ad/create/",
      adBody(r, i, g.id), ["smart_plus_ad_id", "ad_id"]);
    if (!ad.ok) return ad;
    groups.push(g.id); ads.push(ad.id);
  }
  return marketingOk({ camp: camp.id, groups, ads });
}

async function create(r: Run) {
  const a = await account(r.ctx, r.client, r.token, r.x.s.advertiserId);
  if (!a.ok) return a;
  const b = await build(r);
  if (!b.ok) return b;
  const rid = r.st.get("record") ?? randomUUID();
  if (!r.st.get("record")) await r.st.set("record", rid);
  const at = await r.ctx.o.clock.now(), c = r.x.spec.common;
  const madeAt = at.ok ? at.instant : "1970-01-01T00:00:00.000Z";
  const campaign = MarketingPlatformCampaign.parse({ id: rid,
    client: r.client, platform: "tiktok-ads", platformCampaignIdData:
      b.camp, spec: r.x.spec.id, total: c.total, totalEnforced:
      c.budget.per === "lifetime", state: "paused", createdAt: madeAt });
  return marketingOk({ campaign, tiktok: { campaign: b.camp, adGroups:
    b.groups, ads: b.ads, currency: a.currency, madeAt } });
}

type Creates = Pick<MarketingConnector, "createCampaign">;

/** Makes a paused campaign; a repeat with the key touches nothing. */
export function tiktokCampaigns(ctx: TtCtx): Creates {
  return { createCampaign: (async (cap: unknown, client: string,
    i: { idempotencyKey: string; spec: unknown }) => {
    if (!marketingHolds(cap, "worker")) return marketingRefuse(
      "not-permitted", "the action worker alone writes");
    if (!marketingIsKey(i?.idempotencyKey)) return bad("idempotency key");
    const m = await ready(ctx, client, i.spec);
    if (!m.ok) return m;
    const o = await openSession(ctx, client);
    if (!o.ok) return o;
    return once(ctx, client, i.idempotencyKey, "createCampaign", i,
      (st) => create({ ctx, client, token: o.session.access,
        key: i.idempotencyKey, st, x: m.made }));
  }) as Creates["createCampaign"] };
}
