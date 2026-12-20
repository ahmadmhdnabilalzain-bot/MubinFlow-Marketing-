// The paid side of the X connector: a campaign made from a plan,
// lowered, switched on and paused. Pages read 2026-12-20 (Ads API,
// campaign management reference and "making authenticated requests"):
// the Ads API is at ads-api.x.com/12 and signs each request with OAuth
// 1.0a (the connector's own sign-in is OAuth 2.0 and cannot call it),
// so the host gives the client's Ads credentials. Everything is made
// with `entity_status=PAUSED`, nothing is raised, and a thing X says is
// not paused is paused and refused. The campaign carries both the daily
// budget and the total, so X itself enforces the total.
import { createHmac, randomUUID } from "node:crypto";
import { MarketingCampaignSpec, MarketingPlatformCampaign }
  from "@payroll/contract";
import {
  marketingHolds, marketingIsKey, marketingOk, marketingParse,
  marketingRefuse,
} from "@payroll/marketing/marketing";
import { z } from "zod";
import { scrub, type Ans, type Json } from "./call";
import type { XCtx, XOptions } from "./ctx";
import { DEFAULT_MAX_BYTES } from "./http";
import { once, type Steps } from "./ledger";

/** The client's Ads credentials: OAuth 1.0a app and user tokens. */
export type XAdsCreds = { consumerKey: string; consumerSecret: string;
  token: string; tokenSecret: string };
/** What the host adds for the paid side. */
export type XAdsOptions = { ads?: {
  credentials(client: string): Promise<XAdsCreds | undefined>;
  /** The phase of the work (LEDGER 4lh): switching on waits for 4. */
  phase?: number } };
const BASE = "https://ads-api.x.com/12";
const SPEND_PHASE = 4;

const bad = (m: string) => marketingRefuse("invalid-input", m);
const money = z.string().regex(/^\d{1,9}\.\d{2}$/);
const word = z.string().regex(/^[a-z0-9]{1,20}$/);
/** `limit`: the most the caller allows for budget and total. */
const Settings = z.strictObject({ limit: money, accountId: word,
  fundingInstrumentId: word,
  /** Each creative id of the plan to the Post it promotes. */
  tweets: z.record(z.string(), z.string().regex(/^\d{1,19}$/)) });
type Spec = ReturnType<typeof MarketingCampaignSpec.parse>;
type Keyed = { idempotencyKey: string };
type Open = { creds: XAdsCreds; acct: string };

const micro = (m: string) => Number(m.replace(".", "")) * 10_000;
const cents = (m: string) => Number(m.replace(".", ""));
const OBJ: Record<string, string> = { awareness: "REACH", traffic:
  "WEBSITE_CLICKS", engagement: "ENGAGEMENTS", "video-views":
  "VIDEO_VIEWS" };
const BID: Record<string, string> = { "lowest-cost": "AUTO",
  "cost-cap": "TARGET", "bid-cap": "MAX" };
const COUNTRY = ["ae", "uae", "united arab emirates"];

const pct = (s: string) => encodeURIComponent(s).replace(/[!'()*]/g,
  (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

/** The OAuth 1.0a header for a request (HMAC-SHA1, RFC 5849). */
export function oauth(method: string, url: string, params: Record<string,
  string>, c: XAdsCreds, nonce: string, ts: string): string {
  const o: Record<string, string> = { oauth_consumer_key: c.consumerKey,
    oauth_nonce: nonce, oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: ts, oauth_token: c.token, oauth_version: "1.0" };
  const all = Object.entries({ ...params, ...o }).map(([k, v]) =>
    [pct(k), pct(v)] as const).sort((a, b) => a[0] < b[0] ? -1
    : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : 1);
  const base = [method, pct(url), pct(all.map((p) => p.join("=")).join(
    "&"))].join("&");
  const sig = createHmac("sha1", `${pct(c.consumerSecret)}&${pct(
    c.tokenSecret)}`).update(base).digest("base64");
  return "OAuth " + Object.entries({ ...o, oauth_signature: sig }).map(
    ([k, v]) => `${pct(k)}="${pct(v)}"`).join(", ");
}

/** One signed call; parameters go in the query (GET) or the form. */
async function call(ctx: XCtx, client: string, o: Open, method:
  "GET" | "POST" | "PUT", path: string, p: Record<string, string> = {}):
  Ans<{ json: Json }> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : Number.NaN;
  if (Number.isNaN(ms)) return marketingRefuse("platform-error",
    "the clock gave no time, so no call was made");
  const until = ctx.blocked.get(client);
  if (until !== undefined && ms < until) return marketingRefuse(
    "rate-limited", "X asked us to wait; come back after "
    + `${new Date(until).toISOString()}.`);
  const secrets = [o.creds.consumerSecret, o.creds.token,
    o.creds.tokenSecret, o.creds.consumerKey];
  secrets.forEach((s) => ctx.known.add(s));
  const url = `${BASE}/${path}`, qs = new URLSearchParams(p).toString();
  const auth = oauth(method, url, p, o.creds, randomUUID().replace(
    /-/g, ""), String(Math.floor(ms / 1000)));
  const get = method === "GET";
  try {
    const res = await ctx.http({ method, url: get && qs ? `${url}?${qs}`
      : url, maxBytes: ctx.o.maxBytes ?? DEFAULT_MAX_BYTES,
    ...(get ? {} : { body: new TextEncoder().encode(qs) }),
    headers: { accept: "application/json", authorization: auth,
      ...(get ? {} : { "content-type":
        "application/x-www-form-urlencoded" }) } });
    return answer(ctx, client, res, ms);
  } catch (e) {
    return marketingRefuse("platform-error", scrub(`X gave no answer: ${
      (e as Error).message}`, [...ctx.known]));
  }
}

function answer(ctx: XCtx, client: string, res: { status: number;
  headers: Record<string, string>; body: Uint8Array }, ms: number) {
  const text = new TextDecoder().decode(res.body);
  if (res.status === 429) {
    const reset = Number(res.headers["x-rate-limit-reset"]) * 1000;
    const at = reset > ms ? reset : ms + 60_000;
    ctx.blocked.set(client, at);
    return marketingRefuse("rate-limited", "X said: HTTP 429. Come back "
      + `after ${new Date(at).toISOString()}.`);
  }
  if (res.status === 401) return marketingRefuse("token-lapsed",
    "X said: HTTP 401");
  if (res.status >= 400) return marketingRefuse("platform-error", scrub(
    `X said: HTTP ${res.status} ${text.slice(0, 200)}`, [...ctx.known]));
  try { return marketingOk({ json: (text ? JSON.parse(text) : {}) as
    Json }); } catch {
    return marketingRefuse("platform-error", "X's answer was not JSON");
  }
}

const gated = <A extends Keyed>(f: (c: string, i: A) => Ans<object>) =>
  async (cap: unknown, client: string, i: A) => {
    if (!marketingHolds(cap, "worker")) return marketingRefuse(
      "not-permitted", "the action worker alone writes");
    if (!marketingIsKey(i?.idempotencyKey)) return bad("idempotency key");
    return f(client, i);
  };
const ads = (ctx: XCtx) => (ctx.o as XOptions & XAdsOptions).ads;
async function opened(ctx: XCtx, client: string, acct: string):
  Ans<{ o: Open }> {
  const creds = await ads(ctx)?.credentials(client);
  return creds ? marketingOk({ o: { creds, acct } }) : marketingRefuse(
    "not-linked", "no X Ads credentials for this client");
}
const MADE = new Set(["PAUSED"]);
/** The id inside an answer's `data`, if it is a plain id. */
const idOf = (j: Json) => /^[a-z0-9]{1,20}$/.test(String(j.data?.id))
  ? String(j.data.id) : undefined;

/** Makes one thing and says its id; pauses it if X made it live. */
async function make(ctx: XCtx, client: string, o: Open, st: Steps,
  step: string, path: string, p: Record<string, string>) {
  const seen = st.get(step);
  if (seen) return marketingOk({ id: seen });
  const r = await call(ctx, client, o, "POST", path, p);
  if (!r.ok) return r;
  const id = idOf(r.json);
  if (!id) return marketingRefuse("platform-error", "X's answer did "
    + "not name what it made");
  if (p.entity_status && !MADE.has(String(r.json.data.entity_status))) {
    await call(ctx, client, o, "PUT", `${path}/${id}`,
      { entity_status: "PAUSED" });
    return marketingRefuse("platform-error", "X made a thing that was "
      + "not paused; it was paused again");
  }
  await st.set(step, id);
  return marketingOk({ id });
}

type Set1 = { name: string; places: string[] };
/** The ids X gives the places of the plan, or why one has none. */
async function places(ctx: XCtx, client: string, o: Open, spec: Spec) {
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

type Plan = { camp: Record<string, string>; items: Record<string,
  string>[]; tweets: string[] };
function plan(spec: Spec, s: z.infer<typeof Settings>,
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

async function build(ctx: XCtx, client: string, o: Open, st: Steps,
  spec: Spec, s: z.infer<typeof Settings>) {
  const f = await call(ctx, client, o, "GET",
    `accounts/${o.acct}/funding_instruments/${s.fundingInstrumentId}`);
  if (!f.ok) return f;
  const fi = f.json.data ?? {}, lim = Number(fi.credit_limit_local_micro);
  if (fi.currency !== "AED") return bad("the funding instrument counts "
    + `in ${String(fi.currency)}; plans are in AED`);
  if (lim > 0 && micro(spec.common.total) > lim) return bad("the total "
    + "is above the funding instrument's credit limit");
  const pl = await places(ctx, client, o, spec);
  if (!pl.ok) return pl;
  const x = plan(spec, s, pl.sets);
  if (typeof x === "string") return bad(x);
  const c = await make(ctx, client, o, st, "campaign",
    `accounts/${o.acct}/campaigns`, x.camp);
  if (!c.ok) return c;
  const li: string[] = [];
  for (const [n, item] of x.items.entries()) {
    const l = await make(ctx, client, o, st, `item${n}`, `accounts/${
      o.acct}/line_items`, { campaign_id: c.id, ...item });
    if (!l.ok) return l;
    li.push(l.id);
    const t = await attach(ctx, client, o, st, l.id, n, pl.sets[n]!.ids,
      x.tweets);
    if (!t.ok) return t;
  }
  return marketingOk({ campaign: c.id, items: li });
}

async function attach(ctx: XCtx, client: string, o: Open, st: Steps,
  line: string, n: number, locs: string[], tweets: string[]) {
  const a = `accounts/${o.acct}`;
  for (const [k, v] of locs.entries()) {
    if (st.get(`loc${n}.${k}`)) continue;
    const r = await call(ctx, client, o, "POST", `${a}/targeting_criteria`,
      { line_item_id: line, targeting_type: "LOCATION",
        targeting_value: v, operator_type: "EQ" });
    if (!r.ok) return r;
    await st.set(`loc${n}.${k}`, "done");
  }
  if (st.get(`tweets${n}`)) return marketingOk();
  const r = await call(ctx, client, o, "POST", `${a}/promoted_tweets`,
    { line_item_id: line, tweet_ids: tweets.join(",") });
  if (r.ok) await st.set(`tweets${n}`, "done");
  return r;
}

/** Makes a paused campaign; a repeat with the key touches nothing. */
async function createCampaign(ctx: XCtx, client: string,
  i: Keyed & { spec: unknown }): Ans<object> {
  const p = marketingParse(MarketingCampaignSpec, i.spec, "invalid-input");
  if (!p.ok) return p;
  const spec = p.value;
  if (spec.client !== client) return marketingRefuse("client-mismatch",
    "that plan belongs to another client");
  if (spec.platform.platform !== "x-ads") return marketingRefuse(
    "operation-not-offered", `${spec.platform.platform} is not X ads`);
  const s = marketingParse(Settings, spec.platform.settings,
    "invalid-input");
  if (!s.ok) return s;
  const o = await opened(ctx, client, s.value.accountId);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "createCampaign", i,
    async (st) => {
      const b = await build(ctx, client, o.o, st, spec, s.value);
      if (!b.ok) return b;
      const t = await ctx.o.clock.now();
      const id = st.get("record") ?? randomUUID();
      await st.set("record", id);
      return marketingOk({ campaign: MarketingPlatformCampaign.parse({ id,
        client, platform: "x-ads",
        platformCampaignIdData: `${o.o.acct}:${b.campaign}`,
        spec: spec.id, total: spec.common.total, totalEnforced: true,
        state: "paused", createdAt: t.ok ? t.instant
          : "1970-01-01T00:00:00.000Z" }), x: { account: o.o.acct,
        campaign: b.campaign, lineItems: b.items } });
    });
}

/** The record the caller names, and X's id inside it. */
async function campaignOf(ctx: XCtx, client: string, id: unknown):
  Ans<{ rec: MarketingPlatformCampaign; acct: string;
    pid: string }> {
  const g = await ctx.o.store.get(client, "platform-campaign", String(id));
  if (!g.ok) return marketingRefuse("not-found", "no such campaign");
  const r = g.record, m = /^([a-z0-9]{1,20}):([a-z0-9]{1,20})$/.exec(
    r.platformCampaignIdData);
  if (r.client !== client || r.platform !== "x-ads" || !m) {
    return marketingRefuse("operation-not-offered", "that is not an X "
      + "campaign this connector made");
  }
  return marketingOk({ rec: r, acct: m[1]!, pid: m[2]! });
}

/** Lowers the budget or the total; never raises, never changes kind. */
async function updateCampaign(ctx: XCtx, client: string,
  i: Keyed & { campaignId: unknown; spec: unknown }): Ans<object> {
  const c = await campaignOf(ctx, client, i.campaignId);
  if (!c.ok) return c;
  const p = marketingParse(MarketingCampaignSpec, i.spec, "invalid-input");
  if (!p.ok) return p;
  if (p.value.client !== client || p.value.id !== c.rec.spec) {
    return marketingRefuse("client-mismatch", "that plan is not the one "
      + "this campaign was made from");
  }
  const o = await opened(ctx, client, c.acct);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "updateCampaign", i,
    async () => {
      const g = await call(ctx, client, o.o, "GET",
        `accounts/${c.acct}/campaigns/${c.pid}`);
      if (!g.ok) return g;
      const f = lowered(g.json.data ?? {}, p.value, c.rec.total);
      if (typeof f === "string") return bad(f);
      if (Object.keys(f).length) {
        const u = await call(ctx, client, o.o, "PUT",
          `accounts/${c.acct}/campaigns/${c.pid}`, f);
        if (!u.ok) return u;
      }
      return marketingOk({ campaign: { ...c.rec,
        total: p.value.common.total } });
    });
}

/** The fields to change, or the reason none may be. */
function lowered(now: Record<string, unknown>, spec: Spec, was: string):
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

/** The ids of a campaign's line items. */
async function lines(ctx: XCtx, client: string, o: Open, pid: string) {
  const r = await call(ctx, client, o, "GET", `accounts/${o.acct}/`
    + "line_items", { campaign_ids: pid, count: "200" });
  if (!r.ok) return r;
  const ids = ((r.json.data ?? []) as { id?: unknown }[]).map((x) => x.id)
    .filter((v): v is string => typeof v === "string"
      && /^[a-z0-9]{1,20}$/.test(v));
  return marketingOk({ ids });
}

/** Sets the line items and the campaign (the campaign first when
 * pausing, so spend stops at once). */
async function flip(ctx: XCtx, client: string, o: Open, pid: string,
  rec: MarketingPlatformCampaign, status: "ACTIVE" | "PAUSED",
  st: Steps) {
  const l = await lines(ctx, client, o, pid);
  if (!l.ok) return l;
  const order = status === "PAUSED" ? [["campaigns", pid],
    ...l.ids.map((x) => ["line_items", x])] : [...l.ids.map((x) =>
    ["line_items", x]), ["campaigns", pid]];
  for (const [edge, id] of order as [string, string][]) {
    if (st.get(`${status}:${id}`)) continue;
    const r = await call(ctx, client, o, "PUT", `accounts/${o.acct}/${
      edge}/${id}`, { entity_status: status });
    if (!r.ok) return r;
    if (r.json.data?.entity_status !== status) return marketingRefuse(
      "platform-error", "X did not confirm the change");
    await st.set(`${status}:${id}`, "done");
  }
  return marketingOk({ campaign: { ...rec, state: status === "ACTIVE"
    ? "active" as const : "paused" as const } });
}

const spendRefusal = (ctx: XCtx) => (ads(ctx)?.phase ?? 0) >= SPEND_PHASE
  ? null : marketingRefuse("not-permitted", "X spend waits for phase "
    + `${SPEND_PHASE} of the work (the social media phase); the work is `
    + `in phase ${ads(ctx)?.phase ?? "none"} (LEDGER 4lh)`);

const switchTo = (ctx: XCtx, status: "ACTIVE" | "PAUSED") =>
  async (client: string, i: Keyed & { campaignId: unknown }) => {
    const no = status === "ACTIVE" ? spendRefusal(ctx) : null;
    if (no) return no;
    const c = await campaignOf(ctx, client, i.campaignId);
    if (!c.ok) return c;
    const o = await opened(ctx, client, c.acct);
    if (!o.ok) return o;
    return once(ctx, client, i.idempotencyKey,
      status === "ACTIVE" ? "activate" : "pause", i,
      (st) => flip(ctx, client, o.o, c.pid, c.rec, status, st));
  };

const gone = (m: string) => async () => marketingRefuse(
  "operation-not-offered", m);

/** The paid methods of the port that this connector offers. */
export function xAds(ctx: XCtx) {
  return {
    createCampaign: gated((c, i: never) => createCampaign(ctx, c, i)),
    updateCampaign: gated((c, i: never) => updateCampaign(ctx, c, i)),
    activate: gated(switchTo(ctx, "ACTIVE") as never),
    pause: gated(switchTo(ctx, "PAUSED") as never),
    raiseTotal: gated(gone("raising a total needs a limit from the "
      + "caller, which this call has no place for; make a new plan")),
    setAccountLimit: gated(gone("X has no limit on an ad account to "
      + "set; the funding instrument's credit limit is X's own")),
    createAudience: gated(gone("an audience's targeting goes into each "
      + "ad group of a plan; a customer list needs the client's consent "
      + "record, which this unit does not hold")),
  };
}
