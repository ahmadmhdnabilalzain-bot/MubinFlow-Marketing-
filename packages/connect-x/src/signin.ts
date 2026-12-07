// The server's half of the client's sign-in with X, from the
// Authorization Code Flow with PKCE pages (read 2026-12-07): the
// address to send the client to, the exchange of the code that comes
// back (X says the code lives 30 seconds), then `link`; and renewal.
// The client id and secret come through the Secrets port (purpose
// `platform-app`); the secret goes only in a `Basic` header.
import { createHash, randomBytes } from "node:crypto";
import {
  marketingHolds, marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { appOf, exchange } from "./app";
import type { Ans } from "./call";
import { AUTHORIZE, SCOPES, type XCtx } from "./ctx";
import { nowIso, renewSession, xLinks } from "./link";
import { openSession } from "./session";

const STATE_MINUTES = 10;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const b64 = (b: Buffer) => b.toString("base64url");

export function xSignIn(ctx: XCtx) {
  return {
    /** Where to send the client, and the `state` to check on return.
     * The PKCE verifier is kept in the ledger until the code returns. */
    address: async (client: string, i: { redirectUri: string }):
    Ans<{ url: string; state: string }> => {
      if (!/^https:\/\/[^\s#]{1,400}$/.test(String(i?.redirectUri))) {
        return bad("redirect address");
      }
      const app = await appOf(ctx);
      if (!app.ok) return app;
      const at = Date.parse(await nowIso(ctx));
      const state = b64(randomBytes(24));
      const verifier = b64(randomBytes(48));
      ctx.known.add(verifier);
      await ctx.ledger.put(client, `state:${state}`, { shape: "",
        op: "state", steps: { at: String(at), verifier,
          redirect: i.redirectUri } });
      const q = new URLSearchParams({ response_type: "code",
        client_id: app.id, redirect_uri: i.redirectUri,
        scope: SCOPES.join(" "), state, code_challenge:
        b64(createHash("sha256").update(verifier).digest()),
        code_challenge_method: "S256" });
      return marketingOk({ state, url: `${AUTHORIZE}?${q}` });
    },
    /** The code came back: exchange it, then link. */
    complete: async (cap: unknown, client: string, i: {
      state: string; code: string; accountLabelData: string;
      consents: unknown }) => {
      if (!marketingHolds(cap, "link")) return marketingRefuse(
        "not-permitted", "the linking service alone links");
      const seen = typeof i?.state === "string"
        ? await ctx.ledger.get(client, `state:${i.state}`) : undefined;
      const at = Date.parse(await nowIso(ctx));
      if (!seen || seen.steps.used
        || at - Number(seen.steps.at) > STATE_MINUTES * 60_000
        || typeof i.code !== "string" || i.code.length < 4
        || i.code.length > 1000) return bad("the state or code is not "
        + "one this sign-in made, or it has lapsed");
      seen.steps.used = "1";
      await ctx.ledger.put(client, `state:${i.state}`, seen);
      const app = await appOf(ctx);
      if (!app.ok) return app;
      const g = await exchange(ctx, client, { code: i.code,
        grant_type: "authorization_code",
        redirect_uri: seen.steps.redirect!,
        code_verifier: seen.steps.verifier! }, app, at);
      if (!g.ok) return g;
      return xLinks(ctx).link(cap as never, client, {
        platform: "x", wayIn: "operator-app", credential: g.token,
        accountLabelData: i.accountLabelData, consents: i.consents,
        ...(g.refresh ? { refreshToken: g.refresh } : {}),
        ...(g.expiresAt ? { expiresAt: g.expiresAt } : {}) } as never);
    },
    /** Whether the access token lapses within `withinMinutes`. X's
     * tokens last two hours, so the answer is in minutes. Unknown
     * counts as due. */
    due: async (client: string, withinMinutes: number):
    Ans<{ due: boolean; expiresAt?: string }> => {
      const o = await openSession(ctx, client);
      if (!o.ok) return o;
      const at = Date.parse(await nowIso(ctx));
      const e = o.session.expiresAt;
      return marketingOk({ due: e === undefined
        || e - at <= withinMinutes * 60_000,
      ...(e ? { expiresAt: new Date(e).toISOString() } : {}) });
    },
    /** Exchanges the refresh token for a new pair. */
    renew: (cap: unknown, client: string) => marketingHolds(cap, "link")
      ? renewSession(ctx, client) : Promise.resolve(marketingRefuse(
        "not-permitted", "the linking service alone links")),
  };
}
