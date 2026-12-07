// The server's half of the client's sign-in with Meta, from the Login
// pages (read 2026-12-06): the address to send the client to, the
// exchange of the code that comes back, the long-lived token, then
// `link`; and renewal before a token lapses. The application's id and
// secret come through the Secrets port (purpose `platform-app`). The
// secret goes where the pages put it, in the address of the exchange
// (the pages show no header form); it is never logged, stored in a
// record or put in a message.
import { randomBytes, randomUUID } from "node:crypto";
import {
  marketingHolds, marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { send, type Ans } from "./graph";
import { keepOf, metaLinks, refreshWith } from "./link";
import { NEEDS, NEEDS_WRITE } from "./pages";
import { openSession } from "./session";

type Plat = "instagram" | "facebook";
type Link = Parameters<MarketingConnector["link"]>;
const STATE_MINUTES = 10;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const mine = (p: unknown): p is Plat => p === "instagram"
  || p === "facebook";

async function nowMs(ctx: MetaCtx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : Number.NaN;
  return Number.isNaN(ms) ? undefined : ms;
}

/** The application's id and secret, opened for this call only. */
async function appOf(ctx: MetaCtx): Ans<{ id: string; secret: string }> {
  const a = ctx.o.app;
  if (!a) return marketingRefuse("not-linked", "the application's id and "
    + "secret (secret purpose platform-app) were not given");
  const [id, sec] = await Promise.all([
    ctx.o.secrets.open(a.holder, a.idRef, a.adapter),
    ctx.o.secrets.open(a.holder, a.secretRef, a.adapter)]);
  if (!id.ok || !sec.ok) return marketingRefuse("not-linked", "the "
    + "application's id or secret could not be opened");
  ctx.known.addApp(sec.value);
  return marketingOk({ id: id.value, secret: sec.value });
}

/** One exchange at the token address; the answer's token is kept out
 * of every later message. */
async function exchange(ctx: MetaCtx, client: string, platform: Plat,
  query: Record<string, string>, secret: string):
  Ans<{ token: string; days?: number }> {
  const r = await send(ctx, { client, platform }, "", { method: "GET",
    path: "oauth/access_token", query },
  [secret, ...(query.code ? [query.code] : [])]);
  if (!r.ok) return r;
  const t = r.json.access_token;
  if (typeof t !== "string" || t.length < 8 || t.length > 4096) {
    return marketingRefuse("platform-error", "Meta gave no usable token");
  }
  ctx.known.add(client, platform, t);
  const s = Number(r.json.expires_in);
  return marketingOk({ token: t, ...(s > 0 ? { days: s / 86_400 } : {}) });
}

const seatOk = (v: unknown): v is string => typeof v === "string"
  && /^[A-Za-z0-9._:-]{1,120}$/.test(v);

/** The state of a sign-in, if it is this client's, this seat's and
 * young enough; then claimed so that only one caller uses it. */
async function takeState(ctx: MetaCtx, client: string, i: {
  state?: unknown; seat?: unknown }, at: number) {
  const key = `state:${String(i.state)}`;
  const seen = typeof i.state === "string" && i.state.length <= 100
    ? await ctx.ledger.get(client, key) : undefined;
  const s = seen?.steps;
  if (!s?.platform || seen?.outcome || !seatOk(i.seat)
    || s.seat !== i.seat
    || at - Number(s.at) > STATE_MINUTES * 60_000) return undefined;
  const c = await ctx.ledger.claim(client, key, { shape: "", op: "state",
    steps: {}, owner: randomUUID(), until: at + 60_000 }, at);
  if (!c.mine) return undefined;
  c.entry.outcome = { ok: true, value: {} };
  await ctx.ledger.put(client, key, c.entry);
  return c.entry.steps;
}

const day = (ms: number, days: number) =>
  new Date(ms + days * 86_400_000).toISOString().slice(0, 10);

/** The sign-in operations. */
export function metaSignIn(ctx: MetaCtx) {
  const keep = keepOf(ctx);
  const noteLapse = async (client: string, platform: Plat, on: string) => {
    const c = await ctx.o.store.get(client, "connection", platform);
    if (c.ok) await keep(client, { ...c.record, lapsesOn: on },
      c.version);
  };
  return {
    /** Where to send the client, and the `state` to check on return. */
    address: async (client: string, i: { platform: Plat;
      redirectUri: string; seat: string }):
    Ans<{ url: string; state: string }> => {
      if (!mine(i?.platform) || !seatOk(i.seat)) return bad("platform "
        + "or seat");
      if (!(ctx.o.redirectUris ?? []).includes(i.redirectUri)) {
        return bad("that return address is not one that was allowed");
      }
      const app = await appOf(ctx);
      if (!app.ok) return app;
      const at = await nowMs(ctx);
      if (at === undefined) return bad("the clock gave no time");
      const state = randomBytes(24).toString("base64url");
      await ctx.ledger.put(client, `state:${state}`, { shape: "",
        op: "state", steps: { platform: i.platform, at: String(at),
          redirect: i.redirectUri, seat: i.seat } });
      const q = new URLSearchParams({ client_id: app.id,
        redirect_uri: i.redirectUri, state, response_type: "code",
        scope: [...NEEDS[i.platform], ...NEEDS_WRITE[i.platform]]
          .join(",") });
      return marketingOk({ state, url: `https://www.facebook.com/`
        + `${ctx.version}/dialog/oauth?${q}` });
    },
    /** The code came back: exchange it, make it long-lived, link. */
    complete: async (cap: Link[0], client: string, i: {
      state: string; code: string; seat: string; accountLabelData: string;
      consents: Link[2]["consents"]; pageId?: string;
      expectedHandle?: string; expectedPage?: string }) => {
      if (!marketingHolds(cap, "link")) return marketingRefuse(
        "not-permitted", "the linking service alone links");
      if (!i?.expectedHandle && !i?.expectedPage) return bad("a sign-in "
        + "names the account the client entered: expectedHandle or "
        + "expectedPage");
      const at = await nowMs(ctx);
      const steps = at === undefined ? undefined
        : await takeState(ctx, client, i, at);
      if (!steps || at === undefined || typeof i.code !== "string"
        || i.code.length < 4 || i.code.length > 1000) return bad("the "
        + "state or code is not one this sign-in made, or it has lapsed");
      const seen = { steps };
      const platform = seen.steps.platform as Plat;
      const app = await appOf(ctx);
      if (!app.ok) return app;
      const short = await exchange(ctx, client, platform, {
        client_id: app.id, client_secret: app.secret,
        redirect_uri: seen.steps.redirect!, code: i.code }, app.secret);
      if (!short.ok) return short;
      const long = await exchange(ctx, client, platform, {
        grant_type: "fb_exchange_token", client_id: app.id,
        client_secret: app.secret, fb_exchange_token: short.token },
      app.secret);
      if (!long.ok) return long;
      const out: any = await metaLinks(ctx).link(cap, client, {
        platform, wayIn: "operator-app", credential: long.token,
        accountLabelData: i.accountLabelData, consents: i.consents,
        ...(i.pageId ? { pageId: i.pageId } : {}),
        ...(i.expectedHandle ? { expectedHandle: i.expectedHandle }
          : {}), ...(i.expectedPage ? { expectedPage: i.expectedPage }
          : {}) } as never);
      if (!out.ok || long.days === undefined) return out;
      const lapsesOn = day(at, long.days);
      await noteLapse(client, platform, lapsesOn);
      return { ...out, lapsesOn };
    },
    /** Whether the link's token lapses within `withinDays`. An
     * unknown lapse date counts as due. */
    due: async (client: string, platform: Plat, withinDays: number):
    Ans<{ due: boolean; lapsesOn?: string }> => {
      const c = await ctx.o.store.get(client, "connection", platform);
      if (!c.ok) return marketingRefuse("not-linked", "no connection");
      const on = c.record.lapsesOn;
      const at = await nowMs(ctx);
      if (at === undefined) return bad("the clock gave no time");
      const due = on === undefined
        || Date.parse(on) - at <= withinDays * 86_400_000;
      return marketingOk({ due, ...(on ? { lapsesOn: on } : {}) });
    },
    /** Exchanges the user token again before it lapses. Whether that
     * extends it is read from Meta's answer, never assumed. */
    renew: async (cap: Link[0], client: string, platform: Plat) => {
      if (!marketingHolds(cap, "link")) return marketingRefuse(
        "not-permitted", "the linking service alone links");
      const o = await openSession(ctx, client, platform);
      if (!o.ok) return o;
      const app = await appOf(ctx);
      if (!app.ok) return app;
      const before = (await ctx.o.store.get(client, "connection",
        platform));
      const r = await exchange(ctx, client, platform, {
        grant_type: "fb_exchange_token", client_id: app.id,
        client_secret: app.secret, fb_exchange_token: o.session.user },
      app.secret);
      if (!r.ok) return r;
      const out: any = await refreshWith(ctx, client, platform, r.token);
      const at = await nowMs(ctx);
      if (!out.ok || r.days === undefined || at === undefined) return out;
      const lapsesOn = day(at, r.days);
      await noteLapse(client, platform, lapsesOn);
      const was = before.ok ? before.record.lapsesOn : undefined;
      return { ...out, lapsesOn, extended: was === undefined
        || lapsesOn > was };
    },
  };
}
