// The paid side of the X connector: a campaign made from a plan,
// lowered, switched on and paused. Pages read 2026-12-20 (Ads API,
// campaign management reference and "making authenticated requests"):
// the Ads API is at ads-api.x.com/12 and signs each request with OAuth
// 1.0a (the connector's own sign-in is OAuth 2.0 and cannot call it),
// so the host gives the client's Ads credentials. Everything is made
// with `entity_status=PAUSED`, nothing is raised, and a thing X says is
// not paused is paused and refused. The campaign carries both the daily
// budget and the total, so X itself enforces the total.
import { MarketingCampaignSpec, MarketingPlatformCampaign }
  from "@payroll/contract";
import {
  marketingHolds, marketingIsKey, marketingOk, marketingParse,
  marketingRefuse,
} from "@payroll/marketing/marketing";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { call, type Open, type XAdsCreds } from "./ads-sign";
import { bad, lowered, micro, places, plan, Settings, type Spec }
  from "./ads-plan";
import type { Ans, Json } from "./call";
import type { XCtx, XOptions } from "./ctx";
import { once, type Steps } from "./ledger";

/** What the host adds for the paid side. */
export type XAdsOptions = { ads?: {
  credentials(client: string): Promise<XAdsCreds | undefined>;
  /** The phase of the work (LEDGER 4lh): switching on waits for 4. */
  phase?: number } };
const SPEND_PHASE = 4;

type Keyed = { idempotencyKey: string };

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

const UNKNOWN = "outcome unknown: look at the account";
const unsure = (m: string) => m.startsWith("X gave no answer")
  || m.startsWith("X answered, try again")
  || m.startsWith("X's answer was not JSON");
/** Notes the write before it goes; a repeat that finds the note sends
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

/** Makes one thing and says its id; pauses it if X made it live. */
async function make(ctx: XCtx, client: string, o: Open, st: Steps,
  step: string, path: string, p: Record<string, string>) {
  const seen = st.get(step);
  if (seen) return marketingOk({ id: seen });
  const r = await sendOnce(st, step, () => call(ctx, client, o, "POST",
    path, p));
  if (!r.ok) return r;
  const id = idOf(r.json);
  if (!id) return marketingRefuse("platform-error", "X's answer did "
    + "not name what it made");
  if (p.entity_status && !MADE.has(String(r.json.data.entity_status))) {
    const u = await call(ctx, client, o, "PUT", `${path}/${id}`,
      { entity_status: "PAUSED" });
    return marketingRefuse("platform-error", "X made a thing that was "
      + "not paused; " + (u.ok && MADE.has(String(
      u.json.data?.entity_status)) ? "it was paused again"
      : "pausing it failed: look at the account now"));
  }
  await st.set(step, id);
  return marketingOk({ id });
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
    const r = await sendOnce(st, `loc${n}.${k}`, () => call(ctx, client,
      o, "POST", `${a}/targeting_criteria`, { line_item_id: line,
        targeting_type: "LOCATION", targeting_value: v,
        operator_type: "EQ" }));
    if (!r.ok) return r;
    await st.set(`loc${n}.${k}`, "done");
  }
  if (st.get(`tweets${n}`)) return marketingOk();
  const r = await sendOnce(st, `tweets${n}`, () => call(ctx, client, o,
    "POST", `${a}/promoted_tweets`, { line_item_id: line,
      tweet_ids: tweets.join(",") }));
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
  if (new Set(spec.common.audiences).size !== spec.common.audiences
    .length) return bad("an audience is listed twice");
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
