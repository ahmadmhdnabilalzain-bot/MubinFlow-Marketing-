// The server's half of the client's sign-in with TikTok, from the
// Login Kit pages (read 2026-12-07): the address to send the client
// to, the check of the single-use `state` that comes back, the
// exchange of the code, then `link`; and renewal before the refresh
// token lapses. The application's key and secret come through the
// Secrets port (purpose `platform-app`); the secret travels in the
// body of the exchange, as the page shows, and never in an address.
import {
  marketingHolds, marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import type { Ans } from "./api";
import type { TtCtx } from "./ctx";
import { linkSession } from "./link";
import { NEEDS_READ, NEEDS_WRITE } from "./pages";
import { tiktokAdsSignIn } from "./ads-link";
import { makeState, takeState } from "./signin-state";
import {
  appOf, forgetSecret, nowMs, openRaw, sealSession, tokenCall,
} from "./session";

type Link = Parameters<MarketingConnector["link"]>;
const AUTHORIZE = "https://www.tiktok.com/v2/auth/authorize/";
const bad = (m: string) => marketingRefuse("invalid-input", m);
const NOT_LINK = () => marketingRefuse("not-permitted",
  "the linking service alone links");

/** The sign-in operations. */
export function tiktokSignIn(ctx: TtCtx) {
  return {
    /** Advertising has its own sign-in, kept apart from content. */
    ads: tiktokAdsSignIn(ctx),
    /** Where to send the client, and the `state` to check on return.
     * The redirect address must be on the allow-list; the page allows
     * no query and no fragment in it. */
    address: async (client: string, i: { redirectUri: string;
      seat: string; scopes?: readonly string[] }): Ans<{ url: string;
      state: string }> => {
      const app = await appOf(ctx);
      if (!app.ok) return app;
      const s = await makeState(ctx, client, "state", i);
      if (!s.ok) return s;
      const q = new URLSearchParams({ client_key: app.key,
        response_type: "code", redirect_uri: i.redirectUri,
        state: s.state,
        scope: (i.scopes ?? [...NEEDS_READ, ...NEEDS_WRITE]).join(",") });
      return marketingOk({ state: s.state, url: `${AUTHORIZE}?${q}` });
    },
    /** The code came back: check the state, exchange, link. TikTok's
     * own `error` on the return address is passed as `error`. The link
     * is kept only for the account the client entered. */
    complete: async (cap: Link[0], client: string, i: {
      state: string; seat: string; code?: string; error?: string;
      accountLabelData: string; consents: Link[2]["consents"];
      expectedHandle: string }) => {
      if (!marketingHolds(cap, "link")) return NOT_LINK();
      if (!i?.expectedHandle) return bad("a sign-in names the account "
        + "the client entered: expectedHandle");
      const steps = await takeState(ctx, client, "state", i);
      if (!steps) return bad("the state is not one this sign-in made, "
        + "or it has lapsed or been used");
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
        redirect_uri: steps.redirect! }, app.secret);
      if (!t.ok) return t;
      return linkSession(ctx, client, t.s, { wayIn: "operator-app",
        given: i.accountLabelData, consents: i.consents,
        expected: i.expectedHandle });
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
