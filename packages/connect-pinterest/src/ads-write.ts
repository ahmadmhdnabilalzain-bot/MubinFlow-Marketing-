// The paid side of the Pinterest connector: a campaign made from a
// plan, lowered, switched on and paused. Pages read 2026-12-20: Create
// campaigns, Update campaigns, Create ad groups, Create ads (the v5
// reference and its OpenAPI file). Everything is made PAUSED (the API's
// default is ACTIVE, so `status` is always sent), nothing is raised,
// and a thing the platform says is not paused is paused and refused.
// The contract's ad platform list has no `pinterest-ads` yet, so the
// campaign record is kept here (in the ledger), not in the shared store.
import { randomUUID } from "node:crypto";
import { MarketingCampaignSpec, marketingIsId } from "@payroll/contract";
import {
  marketingHolds, marketingIsKey, marketingOk,
  marketingParse, marketingRefuse, type MarketingStore,
} from "@payroll/marketing/marketing";
import { z } from "zod";
import { send, type Ans } from "./call";
import type { PinCtx, PinOptions } from "./ctx";
import { once, type Steps } from "./ledger";
import { openSession } from "./session";

/** What the host adds for the paid side. */
export type PinAdsOptions = { ads?: {
  /** Where the plan's audiences are read from. */
  store: Pick<MarketingStore, "get">;
  /** The phase of the work (LEDGER 4lh): switching on waits for 4. */
  phase?: number } };
const SPEND_PHASE = 4;

const bad = (m: string) => marketingRefuse("invalid-input", m);
const money = z.string().regex(/^\d{1,9}\.\d{2}$/);
/** `limit`: the most the caller allows for budget and total. */
const Settings = z.strictObject({ limit: money,
  adAccountId: z.string().regex(/^\d{1,18}$/),
  /** Each creative id of the plan to the Pin it promotes. */
  pins: z.record(z.string(), z.string().regex(/^\d{1,25}$/)) });
type Spec = ReturnType<typeof MarketingCampaignSpec.parse>;
type Keyed = { idempotencyKey: string };
type Opened = { token: string; acct: string };
type Rec = { id: string; client: string; platform: "pinterest-ads";
  platformCampaignIdData: string; adAccount: string; spec: string;
  total: string; totalEnforced: boolean; state: "paused" | "active";
  createdAt: string; groups: string[]; ads: string[] };

const micro = (m: string) => Number(m.replace(".", "")) * 10_000;
const cents = (m: string) => Number(m.replace(".", ""));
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
function target(a: { targeting: { locations: string[];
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

type Made = { campaign: object; enforced: boolean;
  groups: (cid: string) => object[]; ads: (gids: string[]) => object[] };
/** The three requests of a plan, or why the plan cannot be made. */
function shape(spec: Spec, s: z.infer<typeof Settings>,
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

const ads = (ctx: PinCtx) =>
  (ctx.o as PinOptions & PinAdsOptions).ads;
const gated = <A extends Keyed>(f: (c: string, i: A) => Ans<object>) =>
  async (cap: unknown, client: string, i: A) => {
    if (!marketingHolds(cap, "worker")) return marketingRefuse(
      "not-permitted", "the action worker alone writes");
    if (!marketingIsKey(i?.idempotencyKey)) return bad("idempotency key");
    return f(client, i);
  };
const nowIso = async (ctx: PinCtx) => {
  const t = await ctx.o.clock.now();
  return t.ok ? t.instant : "1970-01-01T00:00:00.000Z";
};
const RK = (id: string) => `RECORD:${id}`;
const keep = (ctx: PinCtx, client: string, r: Rec) =>
  ctx.ledger.put(client, RK(r.id), { shape: "record", op: "record",
    steps: { json: JSON.stringify(r) } });
async function recOf(ctx: PinCtx, client: string, id: unknown):
  Ans<{ rec: Rec }> {
  if (!marketingIsId(id)) return bad("a campaign id is a lower-case id");
  const e = await ctx.ledger.get(client, RK(id));
  return e?.steps.json ? marketingOk({ rec: JSON.parse(e.steps.json) })
    : marketingRefuse("not-found", "no such campaign");
}
async function opened(ctx: PinCtx, client: string, acct: string):
  Ans<{ o: Opened }> {
  const s = await openSession(ctx, client);
  return s.ok ? marketingOk({ o: { token: s.session.user, acct } }) : s;
}

type Item = { data?: { id?: string; status?: string };
  exceptions?: { message?: string }[] };
const call = (ctx: PinCtx, client: string, o: Opened, method:
  "GET" | "POST" | "PATCH", edge: string, json?: object,
query?: Record<string, string | number>) => send(ctx, { client },
  o.token, { method: method as "GET", path: `ad_accounts/${o.acct}${
    edge ? `/${edge}` : ""}`, ...(json ? { json } : {}),
  ...(query ? { query } : {}) });

/** Creates a batch, once for each step; pauses what came back live. */
async function make(ctx: PinCtx, client: string, o: Opened, edge: string,
  items: object[], st: Steps): Ans<{ ids: string[] }> {
  const seen = st.get(edge);
  if (seen) return marketingOk({ ids: JSON.parse(seen) });
  const r = await call(ctx, client, o, "POST", edge, items);
  if (!r.ok) return r;
  const it = (Array.isArray(r.json.items) ? r.json.items : []) as Item[];
  const ex = it.find((x) => x.exceptions?.length);
  if (ex) return marketingRefuse("platform-error", "Pinterest said: "
    + String(ex.exceptions?.[0]?.message ?? "an item was refused"));
  const ids = it.map((x) => x.data?.id ?? "");
  if (ids.length !== items.length || ids.some((v) => !/^\d{1,25}$/
    .test(v))) return marketingRefuse("platform-error", "Pinterest's "
    + "answer did not name each item made");
  if (it.some((x) => x.data?.status !== "PAUSED")) {
    await call(ctx, client, o, "PATCH", edge, ids.map((id) => ({ id,
      status: "PAUSED", ...(edge === "ads" ? { ad_account_id: o.acct }
        : {}) })));
    return marketingRefuse("platform-error", `Pinterest made a ${edge} `
      + "that was not paused; it was paused again");
  }
  await st.set(edge, JSON.stringify(ids));
  return marketingOk({ ids });
}

async function audiences(ctx: PinCtx, client: string, spec: Spec) {
  const sets: { name: string; spec: object }[] = [];
  const store = ads(ctx)?.store;
  if (!store) return marketingRefuse("not-linked", "the host gave no "
    + "store for the plan's audiences (`ads.store`)");
  for (const id of spec.common.audiences) {
    const g = await store.get(client, "audience-spec", id);
    if (!g.ok || g.record.client !== client) return marketingRefuse(
      "not-found", "an audience of the plan is not in the store");
    const t = target(g.record);
    if (typeof t === "string") return bad(t);
    sets.push({ name: g.record.name, spec: t });
  }
  return marketingOk({ sets });
}

async function build(ctx: PinCtx, client: string, o: Opened, st: Steps,
  spec: Spec, s: z.infer<typeof Settings>) {
  const au = await audiences(ctx, client, spec);
  if (!au.ok) return au;
  const x = shape(spec, s, au.sets, o.acct);
  if (typeof x === "string") return bad(x);
  const c = await make(ctx, client, o, "campaigns", [x.campaign], st);
  if (!c.ok) return c;
  const g = await make(ctx, client, o, "ad_groups", x.groups(c.ids[0]!),
    st);
  if (!g.ok) return g;
  const a = await make(ctx, client, o, "ads", x.ads(g.ids), st);
  return a.ok ? marketingOk({ campaign: c.ids[0]!, groups: g.ids,
    ads: a.ids, enforced: x.enforced }) : a;
}

/** Makes a paused campaign; a repeat with the key touches nothing. */
async function createCampaign(ctx: PinCtx, client: string,
  i: Keyed & { spec: unknown }): Ans<object> {
  const raw = i.spec as { platform?: { platform?: unknown } } | undefined;
  if (raw?.platform?.platform !== "pinterest-ads") return marketingRefuse(
    "operation-not-offered", "that plan is not for Pinterest ads");
  // the contract's list has no `pinterest-ads`: checked as a listed id
  const p = marketingParse(MarketingCampaignSpec, { ...raw, platform: {
    ...raw.platform, platform: "x-ads" } }, "invalid-input");
  if (!p.ok) return p;
  const spec = p.value;
  if (spec.client !== client) return marketingRefuse("client-mismatch",
    "that plan belongs to another client");
  const s = marketingParse(Settings, spec.platform.settings,
    "invalid-input");
  if (!s.ok) return s;
  const o = await opened(ctx, client, s.value.adAccountId);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "createCampaign", i,
    async (st) => {
      const a = await call(ctx, client, o.o, "GET", "", undefined);
      if (!a.ok) return a;
      if (a.json.currency !== "AED") return bad("the ad account counts "
        + `in ${String(a.json.currency)}; plans are in AED`);
      const b = await build(ctx, client, o.o, st, spec, s.value);
      if (!b.ok) return b;
      const rec: Rec = { id: st.get("record") ?? randomUUID(), client,
        platform: "pinterest-ads", platformCampaignIdData: b.campaign,
        adAccount: o.o.acct, spec: spec.id, total: spec.common.total,
        totalEnforced: b.enforced, state: "paused", groups: b.groups,
        ads: b.ads, createdAt: await nowIso(ctx) };
      await st.set("record", rec.id);
      await keep(ctx, client, rec);
      return marketingOk({ campaign: rec });
    });
}

/** Lowers the budget or the total; never raises, never changes kind. */
async function updateCampaign(ctx: PinCtx, client: string,
  i: Keyed & { campaignId: unknown; spec: unknown }): Ans<object> {
  const r = await recOf(ctx, client, i.campaignId);
  if (!r.ok) return r;
  const raw = i.spec as { platform?: unknown } | undefined;
  const p = marketingParse(MarketingCampaignSpec, { ...raw, platform: {
    platform: "x-ads", settings: {} } }, "invalid-input");
  if (!p.ok) return p;
  if (p.value.client !== client || p.value.id !== r.rec.spec) {
    return marketingRefuse("client-mismatch", "that plan is not the one "
      + "this campaign was made from");
  }
  const o = await opened(ctx, client, r.rec.adAccount);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "updateCampaign", i,
    () => lower(ctx, client, o.o, r.rec, p.value));
}

async function lower(ctx: PinCtx, client: string, o: Opened, rec: Rec,
  spec: Spec) {
  const id = rec.platformCampaignIdData;
  const g = await call(ctx, client, o, "GET", "campaigns", undefined,
    { campaign_ids: id });
  const now = (g.ok ? g.json.items?.[0] : undefined) as
    Record<string, unknown> | undefined;
  if (!g.ok || !now) return g.ok ? marketingRefuse("not-found",
    "Pinterest holds no such campaign") : g;
  const day = spec.common.budget.per === "day";
  const key = day ? "daily_spend_cap" : "lifetime_spend_cap";
  const want = micro(spec.common.budget.amount), was = Number(now[key]);
  if (Number(now[day ? "lifetime_spend_cap" : "daily_spend_cap"]) > 0) {
    return bad("the kind of budget cannot change");
  }
  if (!(was > 0) || want > was || cents(spec.common.total)
    > cents(rec.total)) return bad("raising is not done here: an "
    + "update only lowers");
  if (want < was) {
    const u = await call(ctx, client, o, "PATCH", "campaigns",
      [{ id, [key]: want }]);
    if (!u.ok) return u;
  }
  const next: Rec = { ...rec, total: spec.common.total };
  await keep(ctx, client, next);
  return marketingOk({ campaign: next });
}

/** Sets the state of the ads, the ad groups, then the campaign (the
 * campaign first when pausing, so spend stops at once). */
async function flip(ctx: PinCtx, client: string, rec: Rec,
  status: "ACTIVE" | "PAUSED", st: Steps) {
  const o = await opened(ctx, client, rec.adAccount);
  if (!o.ok) return o;
  const cs: [string, string[]] = ["campaigns", [rec.platformCampaignIdData]];
  const order: [string, string[]][] = status === "PAUSED"
    ? [cs, ["ad_groups", rec.groups], ["ads", rec.ads]]
    : [["ads", rec.ads], ["ad_groups", rec.groups], cs];
  for (const [edge, ids] of order) {
    if (st.get(`${status}:${edge}`)) continue;
    const r = await call(ctx, client, o.o, "PATCH", edge, ids.map((id) =>
      ({ id, status, ...(edge === "ads" ? { ad_account_id: rec.adAccount }
        : {}) })));
    if (!r.ok) return r;
    await st.set(`${status}:${edge}`, "done");
  }
  const next: Rec = { ...rec, state: status === "ACTIVE" ? "active"
    : "paused" };
  await keep(ctx, client, next);
  return marketingOk({ campaign: next });
}

const spendRefusal = (ctx: PinCtx) =>
  (ads(ctx)?.phase ?? 0) >= SPEND_PHASE ? null : marketingRefuse(
    "not-permitted", `Pinterest spend waits for phase ${SPEND_PHASE} of `
    + `the work (the social media phase); the work is in phase ${
      ads(ctx)?.phase ?? "none"} (LEDGER 4lh)`);

const switchTo = (ctx: PinCtx, status: "ACTIVE" | "PAUSED") =>
  async (client: string, i: Keyed & { campaignId: unknown }) => {
    const no = status === "ACTIVE" ? spendRefusal(ctx) : null;
    if (no) return no;
    const r = await recOf(ctx, client, i.campaignId);
    if (!r.ok) return r;
    return once(ctx, client, i.idempotencyKey,
      status === "ACTIVE" ? "activate" : "pause", i,
      (st) => flip(ctx, client, r.rec, status, st));
  };

const gone = (m: string) => async () => marketingRefuse(
  "operation-not-offered", m);

/** The paid methods of the port that this connector offers. */
export function pinAds(ctx: PinCtx) {
  return {
    createCampaign: gated((c, i: never) => createCampaign(ctx, c, i)),
    updateCampaign: gated((c, i: never) => updateCampaign(ctx, c, i)),
    activate: gated(switchTo(ctx, "ACTIVE") as never),
    pause: gated(switchTo(ctx, "PAUSED") as never),
    raiseTotal: gated(gone("raising a total needs a limit from the "
      + "caller, which this call has no place for; make a new plan")),
    setAccountLimit: gated(gone("Pinterest has no limit on an ad "
      + "account to set; each campaign carries its own cap")),
    createAudience: gated(gone("an audience's targeting goes into each "
      + "ad group of a plan; a customer list needs the client's consent "
      + "record, which this unit does not hold")),
  };
}
