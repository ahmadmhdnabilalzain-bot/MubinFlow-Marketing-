// The server's half of the client's sign-in with TikTok, from the
// Login Kit pages (read 2026-12-07): the address to send the client
// to, the check of the single-use `state` that comes back, the
// exchange of the code, then `link`; and renewal before the refresh
// token lapses. The application's key and secret come through the
// Secrets port (purpose `platform-app`); the secret travels in the
// body of the exchange, as the page shows, and never in an address.
import { randomBytes } from "node:crypto";
import {
  marketingHolds, marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import type { Ans } from "./api";
import type { TtCtx } from "./ctx";
import { linkSession } from "./link";
import { NEEDS_READ, NEEDS_WRITE } from "./pages";
import {
  appOf, forgetSecret, nowMs, openRaw, sealSession, tokenCall,
} from "./session";

type Link = Parameters<MarketingConnector["link"]>;
const STATE_MINUTES = 10;
const AUTHORIZE = "https://www.tiktok.com/v2/auth/authorize/";
const bad = (m: string) => marketingRefuse("invalid-input", m);
const NOT_LINK = () => marketingRefuse("not-permitted",
  "the linking service alone links");

/** The sign-in operations. */
export function tiktokSignIn(ctx: TtCtx) {
  return {
    /** Where to send the client, and the `state` to check on return.
     * The redirect address must be one registered for the app; the
     * page allows no query and no fragment in it. */
    address: async (client: string, i: { redirectUri: string;
      scopes?: readonly string[] }): Ans<{ url: string;
      state: string }> => {
      if (!/^https:\/\/[^\s#?]{1,500}$/.test(String(i?.redirectUri))) {
        return bad("redirect address: https, no query, no fragment");
      }
      const app = await appOf(ctx);
      if (!app.ok) return app;
      const at = await nowMs(ctx);
      if (at === undefined) return bad("the clock gave no time");
      const state = randomBytes(24).toString("base64url");
      await ctx.ledger.put(client, `state:${state}`, { shape: "",
        op: "state", steps: { at: String(at), redirect: i.redirectUri } });
      const q = new URLSearchParams({ client_key: app.key,
        response_type: "code", redirect_uri: i.redirectUri, state,
        scope: (i.scopes ?? [...NEEDS_READ, ...NEEDS_WRITE]).join(",") });
      return marketingOk({ state, url: `${AUTHORIZE}?${q}` });
    },
    /** The code came back: check the state, exchange, link. TikTok's
     * own `error` on the return address is passed as `error`. */
    complete: async (cap: Link[0], client: string, i: {
      state: string; code?: string; error?: string;
      accountLabelData: string; consents: Link[2]["consents"];
      expectedHandle?: string }) => {
      if (!marketingHolds(cap, "link")) return NOT_LINK();
      const seen = typeof i?.state === "string"
        ? await ctx.ledger.get(client, `state:${i.state}`) : undefined;
      const at = await nowMs(ctx);
      if (!seen || seen.steps.used || at === undefined
        || at - Number(seen.steps.at) > STATE_MINUTES * 60_000) {
        return bad("the state is not one this sign-in made, or it has "
          + "lapsed or been used");
      }
      seen.steps.used = "1";
      await ctx.ledger.put(client, `state:${i.state}`, seen);
      if (i.error) return marketingRefuse("invalid-input", "the client "
        + `did not authorise: ${String(i.error).slice(0, 100)}`);
      if (typeof i.code !== "string" || i.code.length < 4
        || i.code.length > 2000) return bad("the code");
      ctx.known.add(i.code);
      const app = await appOf(ctx);
      if (!app.ok) return app;
      const t = await tokenCall(ctx, client, { client_key: app.key,
        client_secret: app.secret, code: i.code,
        grant_type: "authorization_code",
        redirect_uri: seen.steps.redirect! }, app.secret);
      if (!t.ok) return t;
      return linkSession(ctx, client, t.s, { wayIn: "operator-app",
        given: i.accountLabelData, consents: i.consents,
        ...(i.expectedHandle ? { expected: i.expectedHandle } : {}) });
    },
    /** Whether the refresh token lapses within `withinDays`. An
     * unknown lapse date counts as due. */
    due: async (client: string, withinDays: number):
    Ans<{ due: boolean; lapsesOn?: string }> => {
      const c = await ctx.o.store.get(client, "connection", "tiktok");
      if (!c.ok) return marketingRefuse("not-linked", "no connection");
      const on = c.record.lapsesOn;
      const at = await nowMs(ctx);
      if (at === undefined) return bad("the clock gave no time");
      return marketingOk({ due: on === undefined
        || Date.parse(on) - at <= withinDays * 86_400_000,
      ...(on ? { lapsesOn: on } : {}) });
    },
    /** Renews the refresh token now (TikTok gives a new one at each
     * renewal, valid 180 days from then, and ends the old one). */
    renew: async (cap: Link[0], client: string) => {
      if (!marketingHolds(cap, "link")) return NOT_LINK();
      const o = await openRaw(ctx, client);
      if (!o.ok) return o;
      if (!o.session.refresh) return marketingRefuse("token-lapsed",
        "no refresh token was kept; the client must sign in again");
      const app = await appOf(ctx);
      if (!app.ok) return app;
      const t = await tokenCall(ctx, client, { client_key: app.key,
        client_secret: app.secret, grant_type: "refresh_token",
        refresh_token: o.session.refresh }, app.secret);
      if (!t.ok) return t;
      const next = { ...o.session, ...t.s,
        ...(t.s.scopes ? {} : { scopes: o.session.scopes }) };
      const sealed = await sealSession(ctx, client, next);
      if (!sealed.ok) return sealed;
      const lapsesOn = t.s.refreshAt ? new Date(t.s.refreshAt)
        .toISOString().slice(0, 10) : undefined;
      const rec = { ...o.record, secretRef: sealed.ref,
        ...(lapsesOn ? { lapsesOn } : {}) };
      const w = await ctx.o.store.replace(client, "connection", rec,
        o.version);
      if (!w.ok) {
        await forgetSecret(ctx, client, sealed.ref);
        return bad(w.message);
      }
      const gone = await forgetSecret(ctx, client, o.record.secretRef);
      if (!gone.ok) return gone;
      return marketingOk({ lapsesOn: lapsesOn ?? null,
        accessLasts: t.s.accessAt ? "until " + new Date(t.s.accessAt)
          .toISOString() : "not given" });
    },
  };
}
