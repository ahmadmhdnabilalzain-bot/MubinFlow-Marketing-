// The paid side of the Pinterest connector: a campaign made from a
// plan, lowered, switched on and paused. Pages read 2026-12-20: Create
// campaigns, Update campaigns, Create ad groups, Create ads (the v5
// reference and its OpenAPI file). Everything is made PAUSED (the API's
// default is ACTIVE, so `status` is always sent), nothing is raised,
// and a thing the platform says is not paused is paused and refused.
// The campaign record is the shared `platform-campaign` one, the same as
// for the other platforms: the host keeps it, and `platformCampaignIdData`
// names the ad account and the campaign. The ad groups and ads are read
// from Pinterest when the campaign is switched.
import { randomUUID } from "node:crypto";
import {
  MarketingCampaignSpec, MarketingPlatformCampaign, marketingIsId,
} from "@payroll/contract";
import {
  marketingHolds, marketingIsKey, marketingOk,
  marketingParse, marketingRefuse, type MarketingStore,
} from "@payroll/marketing/marketing";
import { cents, micro, type Opts, Settings, shape, target, type Spec }
  from "./ads-shape";
import { send, type Ans, type Json } from "./call";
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
type Keyed = { idempotencyKey: string };
type Opened = { token: string; acct: string };
type Rec = MarketingPlatformCampaign;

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
/** The record the caller names, and Pinterest's ids inside it. */
async function recOf(ctx: PinCtx, client: string, id: unknown):
  Ans<{ rec: Rec; acct: string; pid: string }> {
  if (!marketingIsId(id)) return bad("a campaign id is a lower-case id");
  const store = ads(ctx)?.store;
  if (!store) return marketingRefuse("not-linked", "the host gave no "
    + "store for the campaign records (`ads.store`)");
  const g = await store.get(client, "platform-campaign", id);
  if (!g.ok) return marketingRefuse("not-found", "no such campaign");
  const r = g.record, m = /^(\d{1,18}):(\d{1,25})$/.exec(
    r.platformCampaignIdData);
  if (r.client !== client || r.platform !== "pinterest-ads" || !m) {
    return marketingRefuse("operation-not-offered", "that is not a "
      + "Pinterest campaign this connector made");
  }
  return marketingOk({ rec: r, acct: m[1]!, pid: m[2]! });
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

const UNKNOWN = "outcome unknown: look at the account";
const unsure = (m: string) => m.startsWith("Pinterest gave no answer")
  || m.startsWith("Pinterest answered, try again");
/** Notes the write before it goes; a repeat that finds the note with
 * no answer sends nothing. Any answer of Pinterest's clears it. */
async function sendOnce(st: Steps, name: string,
  f: () => Ans<{ json: Json }>) {
  const k = `sending:${name}`;
  if (st.get(k) === "1") return marketingRefuse("platform-error", UNKNOWN);
  await st.set(k, "1");
  const r = await f();
  if (r.ok || !unsure(r.message)) await st.set(k, "0");
  return r;
}

/** Creates a batch, once for each step; pauses what came back live. */
async function make(ctx: PinCtx, client: string, o: Opened, edge: string,
  items: object[], st: Steps): Ans<{ ids: string[] }> {
  const seen = st.get(edge);
  if (seen) return marketingOk({ ids: JSON.parse(seen) });
  const r = await sendOnce(st, edge, () => call(ctx, client, o, "POST",
    edge, items));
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
  spec: Spec, s: Opts) {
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
  const p = marketingParse(MarketingCampaignSpec, i.spec, "invalid-input");
  if (!p.ok) return p;
  const spec = p.value;
  if (spec.client !== client) return marketingRefuse("client-mismatch",
    "that plan belongs to another client");
  if (new Set(spec.common.audiences).size !== spec.common.audiences
    .length) return bad("an audience is listed twice");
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
      const rec = MarketingPlatformCampaign.parse({
        id: st.get("record") ?? randomUUID(), client,
        platform: "pinterest-ads", platformCampaignIdData:
          `${o.o.acct}:${b.campaign}`, spec: spec.id,
        total: spec.common.total, totalEnforced: b.enforced,
        state: "paused", createdAt: await nowIso(ctx) });
      await st.set("record", rec.id);
      return marketingOk({ campaign: rec, pinterest: { account: o.o.acct,
        campaign: b.campaign, adGroups: b.groups, ads: b.ads } });
    });
}

/** Lowers the budget or the total; never raises, never changes kind. */
async function updateCampaign(ctx: PinCtx, client: string,
  i: Keyed & { campaignId: unknown; spec: unknown }): Ans<object> {
  const r = await recOf(ctx, client, i.campaignId);
  if (!r.ok) return r;
  const p = marketingParse(MarketingCampaignSpec, i.spec, "invalid-input");
  if (!p.ok) return p;
  if (p.value.client !== client || p.value.id !== r.rec.spec) {
    return marketingRefuse("client-mismatch", "that plan is not the one "
      + "this campaign was made from");
  }
  const o = await opened(ctx, client, r.acct);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "updateCampaign", i,
    () => lower(ctx, client, o.o, r, p.value));
}

type Named = { rec: Rec; acct: string; pid: string };
async function lower(ctx: PinCtx, client: string, o: Opened,
  { rec, pid: id }: Named, spec: Spec) {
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
  return marketingOk({ campaign: { ...rec, total: spec.common.total } });
}

/** The ids of a campaign's ad groups or ads, from Pinterest. */
async function idsOf(ctx: PinCtx, client: string, o: Opened,
  edge: string, pid: string): Ans<{ ids: string[] }> {
  const r = await call(ctx, client, o, "GET", edge, undefined,
    { campaign_ids: pid, page_size: 250 });
  if (!r.ok) return r;
  if (r.json.bookmark) return marketingRefuse("platform-error",
    `Pinterest holds more ${edge} than one page of this campaign`);
  const it = (Array.isArray(r.json.items) ? r.json.items : []) as
    { id?: unknown }[];
  const ids = it.map((x) => String(x.id));
  return ids.every((v) => /^\d{1,25}$/.test(v)) ? marketingOk({ ids })
    : marketingRefuse("platform-error", `Pinterest's ${edge} answer did `
      + "not name each item");
}

/** Sets the state of the ads, the ad groups, then the campaign (the
 * campaign first when pausing, so spend stops at once). */
async function flip(ctx: PinCtx, client: string, { rec, acct, pid }:
  Named, status: "ACTIVE" | "PAUSED", st: Steps) {
  const o = await opened(ctx, client, acct);
  if (!o.ok) return o;
  const g = await idsOf(ctx, client, o.o, "ad_groups", pid);
  if (!g.ok) return g;
  const a = await idsOf(ctx, client, o.o, "ads", pid);
  if (!a.ok) return a;
  const cs: [string, string[]] = ["campaigns", [pid]];
  const order: [string, string[]][] = status === "PAUSED"
    ? [cs, ["ad_groups", g.ids], ["ads", a.ids]]
    : [["ads", a.ids], ["ad_groups", g.ids], cs];
  for (const [edge, ids] of order) {
    if (st.get(`${status}:${edge}`)) continue;
    const r = await call(ctx, client, o.o, "PATCH", edge, ids.map((id) =>
      ({ id, status, ...(edge === "ads" ? { ad_account_id: acct }
        : {}) })));
    if (!r.ok) return r;
    await st.set(`${status}:${edge}`, "done");
  }
  return marketingOk({ campaign: { ...rec, state: status === "ACTIVE"
    ? "active" as const : "paused" as const } });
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
      (st) => flip(ctx, client, r, status, st));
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
