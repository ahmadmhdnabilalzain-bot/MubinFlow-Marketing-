// The server's half of the member's sign-in with LinkedIn, from the
// authorization code flow page (read 2026-12-07): the address to send
// the member to, the exchange of the code that comes back, then
// `link`; and renewal. The application's id and secret come through
// the Secrets port (purpose `platform-app`). The secret goes in the
// body of the exchange, where the page puts it, never in an address;
// it is never logged or kept, and is scrubbed from every message.
import { randomBytes } from "node:crypto";
import {
  marketingHolds, marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { send, type Ans } from "./api";
import { AUTH, type LiCtx } from "./ctx";
import { keepOf, linkWith, refreshWith, type In } from "./link";
import { ALL_SCOPES } from "./pages";
import { appOf, openSession } from "./session";

/** The state lives 10 minutes; the page says the code lives 30. */
const STATE_MINUTES = 10;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const day = (ms: number, s: number) =>
  new Date(ms + s * 1000).toISOString().slice(0, 10);

async function nowMs(ctx: LiCtx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : Number.NaN;
  return Number.isNaN(ms) ? undefined : ms;
}

type Got = { token: string; refresh?: string; seconds?: number };

/** One exchange at the token address; the answer's tokens are kept
 * out of every later message. */
async function exchange(ctx: LiCtx, client: string,
  form: Record<string, string>, secret: string): Ans<Got> {
  const r = await send(ctx, client, "", { method: "POST", token: false,
    url: `${AUTH}/accessToken`, bytes: { data: new TextEncoder().encode(
      new URLSearchParams(form).toString()),
    type: "application/x-www-form-urlencoded" } }, [secret]);
  if (!r.ok) return r;
  const t = r.json.access_token, rt = r.json.refresh_token;
  if (typeof t !== "string" || t.length < 8 || t.length > 4096) {
    return marketingRefuse("platform-error",
      "LinkedIn gave no usable token");
  }
  ctx.known.add(t);
  if (typeof rt === "string") ctx.known.add(rt);
  const s = Number(r.json.expires_in);
  return marketingOk({ token: t, ...(typeof rt === "string"
    && rt.length >= 8 ? { refresh: rt } : {}),
  ...(s > 0 ? { seconds: s } : {}) });
}

type Complete = In & { state: string; code: string };

/** The sign-in operations. */
export function liSignIn(ctx: LiCtx) {
  const noteLapse = async (client: string, on: string) => {
    const c = await ctx.o.store.get(client, "connection", "linkedin");
    if (c.ok) await keepOf(ctx)(client, { ...c.record, lapsesOn: on },
      c.version);
  };
  return {
    /** Where to send the member, and the `state` to check on return. */
    address: async (client: string, i: { redirectUri: string }):
    Ans<{ url: string; state: string }> => {
      if (!/^https:\/\/[^\s#]{1,400}$/.test(String(i?.redirectUri))) {
        return bad("redirect address");
      }
      const app = await appOf(ctx);
      if (!app.ok) return app;
      const at = await nowMs(ctx);
      if (at === undefined) return bad("the clock gave no time");
      const state = randomBytes(24).toString("base64url");
      await ctx.ledger.put(client, `state:${state}`, { shape: "",
        op: "state", steps: { at: String(at),
          redirect: i.redirectUri } });
      const q = new URLSearchParams({ response_type: "code",
        client_id: app.id, redirect_uri: i.redirectUri, state,
        scope: ALL_SCOPES.join(" ") });
      return marketingOk({ state,
        url: `${AUTH}/authorization?${q}` });
    },
    /** The code came back: exchange it, then link. */
    complete: async (cap: unknown, client: string, i: Complete) => {
      if (!marketingHolds(cap, "link")) return marketingRefuse(
        "not-permitted", "the linking service alone links");
      const seen = typeof i?.state === "string"
        ? await ctx.ledger.get(client, `state:${i.state}`) : undefined;
      const at = await nowMs(ctx);
      if (!seen || seen.steps.used || at === undefined
        || at - Number(seen.steps.at) > STATE_MINUTES * 60_000
        || typeof i.code !== "string" || i.code.length < 4
        || i.code.length > 1000) return bad("the state or code is not "
        + "one this sign-in made, or it has lapsed");
      seen.steps.used = "1";
      await ctx.ledger.put(client, `state:${i.state}`, seen);
      const app = await appOf(ctx);
      if (!app.ok) return app;
      const got = await exchange(ctx, client, { grant_type:
        "authorization_code", code: i.code, client_id: app.id,
      client_secret: app.secret, redirect_uri: seen.steps.redirect! },
      app.secret);
      if (!got.ok) return got;
      const out: any = await linkWith(ctx, client, { ...i, platform:
        "linkedin", wayIn: "operator-app", credential: got.token },
      got.refresh ? { refresh: got.refresh } : {});
      if (!out.ok || got.seconds === undefined) return out;
      const lapsesOn = day(at, got.seconds);
      await noteLapse(client, lapsesOn);
      return { ...out, lapsesOn };
    },
    /** Whether the link's token lapses within `withinDays`. An
     * unknown lapse date counts as due. */
    due: async (client: string, withinDays: number):
    Ans<{ due: boolean; lapsesOn?: string }> => {
      const c = await ctx.o.store.get(client, "connection", "linkedin");
      if (!c.ok) return marketingRefuse("not-linked", "no connection");
      const on = c.record.lapsesOn;
      const at = await nowMs(ctx);
      if (at === undefined) return bad("the clock gave no time");
      const due = on === undefined
        || Date.parse(on) - at <= withinDays * 86_400_000;
      return marketingOk({ due, ...(on ? { lapsesOn: on } : {}) });
    },
    /** Exchanges the refresh token for a new access token, when the
     * application holds programmatic refresh tokens (a limited set of
     * partners, the refresh page says); otherwise the member signs in
     * again, and the answer says so. */
    renew: async (cap: unknown, client: string) => {
      if (!marketingHolds(cap, "link")) return marketingRefuse(
        "not-permitted", "the linking service alone links");
      const o = await openSession(ctx, client);
      if (!o.ok) return o;
      if (!o.session.refresh) return marketingRefuse(
        "operation-not-offered", "no refresh token was issued: the "
        + "refresh page limits programmatic refresh tokens to approved "
        + "partners; the member signs in again before the token lapses");
      const app = await appOf(ctx);
      if (!app.ok) return app;
      const got = await exchange(ctx, client, { grant_type:
        "refresh_token", refresh_token: o.session.refresh,
      client_id: app.id, client_secret: app.secret }, app.secret);
      if (!got.ok) return got;
      const out: any = await refreshWith(ctx, client, got.token,
        got.refresh ?? o.session.refresh);
      const at = await nowMs(ctx);
      if (!out.ok || got.seconds === undefined || at === undefined) {
        return out;
      }
      const lapsesOn = day(at, got.seconds);
      await noteLapse(client, lapsesOn);
      return { ...out, lapsesOn };
    },
  };
}
