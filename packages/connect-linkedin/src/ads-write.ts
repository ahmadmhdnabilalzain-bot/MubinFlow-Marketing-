// `createCampaign` for LinkedIn, from the Marketing API pages (read
// 2026-12-20, version 202611): `POST rest/adAccounts/{id}/
// adCampaignGroups` and `.../adCampaigns` (a 201 with the new id in
// the `x-restli-id` header), money as `{amount, currencyCode}`,
// times in milliseconds, scope `rw_ads`. A plan becomes one campaign
// group, made DRAFT (a group may be made ACTIVE or DRAFT only), whose
// total budget is the plan's total, and one campaign per audience,
// made PAUSED, each with its share of the budget rounded down. Each is
// read back to see it is not serving. The plan is checked before any
// request. Creatives need posts and media and are not made here.
// Creating an ad account is a platform tier, not code: the account is
// named in the plan's settings and must already exist.
import { randomUUID } from "node:crypto";
import { z } from "zod";
import {
  Lang, MarketingCampaignSpec, MarketingPlatformCampaign,
  type MarketingAudienceSpec,
} from "@payroll/contract";
import {
  marketingHolds, marketingIsKey, marketingOk, marketingParse,
  marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { send, type Ans, type Json } from "./api";
import type { LiCtx } from "./ctx";
import { once, type Steps } from "./ledger";
import { openSession } from "./session";

const UAE_GEO = "urn:li:geo:104305776";
const MONEY = /^\d{1,9}\.\d{2}$/, MAX_SETS = 10, SCOPE = "rw_ads";
const bad = (m: string) => marketingRefuse("invalid-input", m);
const gone = (m: string) => marketingRefuse("operation-not-offered", m);

/** `spec.platform.settings` of a LinkedIn plan. `uaeGeo` is the UAE's
 * location URN alone: any other place is refused (4fq). */
export const LiSettings = z.strictObject({
  adAccount: z.string().regex(/^\d{1,20}$/), limit: z.string()
    .regex(MONEY), uaeGeo: z.literal(UAE_GEO),
  language: Lang.default("en"),
});
type Spec = ReturnType<typeof MarketingCampaignSpec.parse>;
type Obj = { type: string; goal: string; cost: string };
type Made = { spec: Spec; s: z.infer<typeof LiSettings>;
  auds: MarketingAudienceSpec[]; obj: Obj };

/** The objectives offered; the rest need a form, a pixel or a chat. */
const OBJECTIVES: Record<string, Obj> = {
  awareness: { type: "BRAND_AWARENESS", goal: "MAX_IMPRESSION",
    cost: "CPM" },
  traffic: { type: "WEBSITE_VISIT", goal: "MAX_CLICK", cost: "CPC" },
};
const UAE = ["ae", "uae", "united arab emirates"];
const cents = (m: string) => Number(m.replace(".", ""));
const money = (c: number) => `${Math.floor(c / 100)}.${String(c % 100)
  .padStart(2, "0")}`;

/** Everything that can be refused without a request. */
async function ready(ctx: LiCtx, client: string, raw: unknown):
Ans<{ made: Made }> {
  const p = marketingParse(MarketingCampaignSpec, raw, "invalid-input");
  if (!p.ok) return p;
  const spec = p.value, c = spec.common;
  if (spec.client !== client) return marketingRefuse("client-mismatch",
    "that plan belongs to another client");
  if (spec.platform.platform !== "linkedin-ads") return gone(
    `${spec.platform.platform} is not LinkedIn`);
  const s = marketingParse(LiSettings, spec.platform.settings,
    "invalid-input");
  if (!s.ok) return s;
  const obj = OBJECTIVES[c.objective];
  if (!obj) return gone(`the objective "${c.objective}" needs a form, `
    + "pixel or chat the plan does not carry");
  if (c.bidding.strategy !== "lowest-cost") return gone("only automated "
    + "bidding is offered for LinkedIn plans");
  if (cents(c.budget.amount) > cents(s.value.limit)
    || cents(c.total) > cents(s.value.limit)) return bad("the budget or "
    + "the total is above the limit the caller passed");
  if (c.audiences.length > MAX_SETS) return bad(`up to ${MAX_SETS} audiences`);
  if (new Set(c.audiences).size !== c.audiences.length) return bad(
    "an audience is listed twice");
  const a = await audiencesOf(ctx, client, c.audiences);
  return a.ok ? marketingOk({ made: { spec, s: s.value, auds: a.list,
    obj } }) : a;
}

async function audiencesOf(ctx: LiCtx, client: string, ids: string[]):
  Ans<{ list: MarketingAudienceSpec[] }> {
  const list: MarketingAudienceSpec[] = [];
  for (const id of ids) {
    const g = await ctx.o.store.get(client, "audience-spec", id);
    if (!g.ok) return marketingRefuse("not-found", "an audience of the "
      + "plan is not in the store");
    if (g.record.client !== client) return marketingRefuse(
      "client-mismatch", "an audience belongs to another client");
    const why = unfit(g.record);
    if (why) return gone(why);
    list.push(g.record);
  }
  return marketingOk({ list });
}

/** Why an audience cannot become LinkedIn targeting, if so. Only the
 * UAE as a place is offered: the age, interest and language facets
 * are not read from a page yet, and a filter dropped silently would
 * widen the reach. */
export function unfit(a: MarketingAudienceSpec): string | undefined {
  const t = a.targeting;
  if (a.source !== "targeting") return `${a.source} audiences are not `
    + "offered for LinkedIn plans";
  if (t.locations.some((l) => !UAE.includes(l.toLowerCase()))) {
    return "LinkedIn plans reach the UAE only";
  }
  return t.interests.length || t.languages.length || t.ageMin !== undefined
    || t.ageMax !== undefined ? "age, interest and language targeting "
    + "are not offered for LinkedIn plans yet" : undefined;
}

const UNKNOWN = "outcome unknown: look at the account";
const unsure = (m: string) => m.startsWith("LinkedIn gave no answer")
  || m.startsWith("LinkedIn answered, try again");
/** Notes the call before it goes; a repeat that finds the note with no
 * answer sends nothing. An answer that may follow a write (none, or a
 * server error) keeps the note. */
async function sendOnce(st: Steps, name: string,
  f: () => Ans<{ json: Json; headers: Record<string, string> }>) {
  const k = `sending:${name}`;
  if (st.get(k) === "1") return marketingRefuse("platform-error", UNKNOWN);
  await st.set(k, "1");
  const r = await f();
  if (r.ok || !unsure(r.message)) await st.set(k, "0");
  return r;
}

const stopped = (what: string, status: unknown, again: boolean) =>
  marketingRefuse("platform-error", `LinkedIn said: the ${what} is ${
    String(status)}, not paused; ${again ? "it was paused again"
    : "look at the account"}`);

/** Reads a made item back; it must not be serving. One that is gets
 * one write at once to pause it (nothing serves before phase 4). */
async function seen(ctx: LiCtx, client: string, tok: string, path: string,
  want: string): Ans<object> {
  const r = await send(ctx, client, tok, { method: "GET", path });
  if (!r.ok) return r;
  if (r.json.status === want) return marketingOk();
  const live = r.json.status === "ACTIVE";
  if (live) await send(ctx, client, tok, { method: "POST", path,
    headers: { "x-restli-method": "PARTIAL_UPDATE" },
    json: { patch: { $set: { status: "PAUSED" } } } });
  return stopped(path.includes("Group") ? "campaign group" : "campaign",
    r.json.status, live);
}

async function make(ctx: LiCtx, client: string, tok: string, st: Steps,
  name: string, path: string, body: Json, want: string):
  Ans<{ id: string }> {
  let id = st.get(name);
  if (!id) {
    const r = await sendOnce(st, name, () => send(ctx, client, tok,
      { method: "POST", path, json: body }));
    if (!r.ok) return r;
    id = r.headers["x-restli-id"];
    if (!id || !/^\d{1,20}$/.test(id)) return marketingRefuse(
      "platform-error", "LinkedIn said: it gave no id; look at the "
      + "account");
    await st.set(name, id);
  }
  if (st.get(`read:${name}`) !== "1") {
    const v = await seen(ctx, client, tok, `${path}/${id}`, want);
    if (!v.ok) return v;
    await st.set(`read:${name}`, "1");
  }
  return marketingOk({ id });
}

async function accountOf(ctx: LiCtx, client: string, tok: string,
  acct: string): Ans<{ currency: string }> {
  const r = await send(ctx, client, tok, { method: "GET",
    path: `adAccounts/${acct}` });
  if (!r.ok) return r;
  if (r.json.status !== "ACTIVE") return bad("the ad account is not active");
  const c = r.json.currency;
  if (typeof c !== "string" || !/^[A-Z]{3}$/.test(c)) {
    return marketingRefuse("platform-error",
      "LinkedIn gave no currency for the ad account");
  }
  return c === "AED" ? marketingOk({ currency: c })
    : bad("the plan's money is in dirhams; the ad account is not");
}

const amount = (c: number, cur: string) => ({ amount: money(c),
  currencyCode: cur });

function groupBody(x: Made, cur: string): Json {
  const c = x.spec.common;
  return { account: `urn:li:sponsoredAccount:${x.s.adAccount}`,
    name: `Campaign ${x.spec.id.slice(0, 8)}`, status: "DRAFT",
    runSchedule: { start: Date.parse(c.schedule.start),
      end: Date.parse(c.schedule.end) },
    totalBudget: amount(cents(c.total), cur) };
}

function campaignBody(x: Made, a: MarketingAudienceSpec, group: string,
  cur: string): Json {
  const c = x.spec.common, acct = x.s.adAccount;
  const share = Math.floor(cents(c.budget.amount) / x.auds.length);
  return { account: `urn:li:sponsoredAccount:${acct}`,
    campaignGroup: `urn:li:sponsoredCampaignGroup:${group}`,
    name: a.name.slice(0, 100), type: "SPONSORED_UPDATES",
    objectiveType: x.obj.type, optimizationTargetType: x.obj.goal,
    costType: x.obj.cost, unitCost: amount(0, cur),
    creativeSelection: "OPTIMIZED", status: "PAUSED",
    audienceExpansionEnabled: false, offsiteDeliveryEnabled: false,
    locale: { country: "AE", language: x.s.language },
    runSchedule: { start: Date.parse(c.schedule.start),
      end: Date.parse(c.schedule.end) },
    [c.budget.per === "day" ? "dailyBudget" : "totalBudget"]:
      amount(share, cur),
    targetingCriteria: { include: { and: [{ or: {
      "urn:li:adTargetingFacet:locations": [x.s.uaeGeo] } }] } } };
}

async function build(ctx: LiCtx, client: string, tok: string, st: Steps,
  x: Made, cur: string): Ans<{ group: string; campaigns: string[] }> {
  const acct = `adAccounts/${x.s.adAccount}`;
  const g = await make(ctx, client, tok, st, "group",
    `${acct}/adCampaignGroups`, groupBody(x, cur), "DRAFT");
  if (!g.ok) return g;
  const campaigns: string[] = [];
  for (const a of x.auds) {
    const c = await make(ctx, client, tok, st, `campaign:${a.id}`,
      `${acct}/adCampaigns`, campaignBody(x, a, g.id, cur), "PAUSED");
    if (!c.ok) return c;
    campaigns.push(c.id);
  }
  return marketingOk({ group: g.id, campaigns });
}

async function create(ctx: LiCtx, client: string, st: Steps, x: Made) {
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  const tok = o.session.token;
  if (o.session.scopes && !o.session.scopes.includes(SCOPE)) {
    return marketingRefuse("not-permitted", `the scope ${SCOPE} was not `
      + "granted");
  }
  const a = await accountOf(ctx, client, tok, x.s.adAccount);
  if (!a.ok) return a;
  const b = await build(ctx, client, tok, st, x, a.currency);
  if (!b.ok) return b;
  const id = st.get("record") ?? randomUUID();
  await st.set("record", id);
  const t = await ctx.o.clock.now();
  const campaign = MarketingPlatformCampaign.parse({ id, client,
    platform: "linkedin-ads", platformCampaignIdData: b.group,
    spec: x.spec.id, total: x.spec.common.total, totalEnforced: true,
    state: "paused", createdAt: t.ok ? t.instant
      : "1970-01-01T00:00:00.000Z" });
  return marketingOk({ campaign, linkedin: { campaignGroup: b.group,
    campaigns: b.campaigns, currency: a.currency,
    adsNotMade: x.spec.common.creative } });
}

/** Makes a paused campaign; a repeat with the key touches nothing. */
export async function createCampaign(ctx: LiCtx, client: string,
  i: { idempotencyKey: string; spec: unknown }): Ans<object> {
  const r = await ready(ctx, client, i.spec);
  if (!r.ok) return r;
  return once(ctx, client, i.idempotencyKey, "createCampaign", i,
    (st) => create(ctx, client, st, r.made));
}

/** The paid door of the port: the worker capability and a key first. */
export function liAds(ctx: LiCtx):
Pick<MarketingConnector, "createCampaign"> {
  return { createCampaign: (async (cap: unknown, client: string,
    i: { idempotencyKey: string; spec: unknown }) => {
    if (!marketingHolds(cap, "worker")) return marketingRefuse(
      "not-permitted", "the action worker alone writes");
    if (!marketingIsKey(i?.idempotencyKey)) return bad("idempotency key");
    return createCampaign(ctx, client, i);
  }) as unknown as MarketingConnector["createCampaign"] };
}
