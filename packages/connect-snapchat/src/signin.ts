// The server's half of the client's sign-in with Snapchat, from the
// Get Started and Authentication pages (read 2026-12-07): the address
// to send the client to (scope `snapchat-profile-api`, a `state`), the
// exchange of the code that comes back, then `link`. The OAuth app's
// id and secret come through the Secrets port (purpose `platform-app`).
import { randomBytes } from "node:crypto";
import {
  marketingHolds, marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { ACCOUNTS, SCOPE, type SnapCtx } from "./ctx";
import { snapLinks } from "./link";
import { clockMs, noClock } from "./session";
import { appOf, tokenCall } from "./token";

type Link = Parameters<MarketingConnector["link"]>;
const STATE_MINUTES = 10;
const bad = (m: string) => marketingRefuse("invalid-input", m);

/** The sign-in operations. */
export function snapSignIn(ctx: SnapCtx) {
  return {
    /** Where to send the client, and the `state` to check on return. */
    address: async (client: string, i: { redirectUri: string }) => {
      if (!/^https:\/\/[^\s#]{1,400}$/.test(String(i?.redirectUri))) {
        return bad("redirect address");
      }
      const app = await appOf(ctx);
      if (!app.ok) return app;
      const nowAt = await clockMs(ctx);
      if (nowAt === undefined) return noClock();
      const state = randomBytes(24).toString("base64url");
      await ctx.ledger.put(client, `state:${state}`, { shape: "",
        op: "state", steps: { at: String(nowAt),
          redirect: i.redirectUri } });
      const q = new URLSearchParams({ response_type: "code",
        client_id: app.id, redirect_uri: i.redirectUri, scope: SCOPE,
        state });
      return marketingOk({ state, url:
        `${ACCOUNTS}/login/oauth2/authorize?${q}` });
    },
    /** The code came back: check the state, exchange the code, link. */
    complete: async (cap: Link[0], client: string, i: {
      state: string; code: string; accountLabelData: string;
      consents: Link[2]["consents"]; expectedHandle?: string }) => {
      if (!marketingHolds(cap, "link")) return marketingRefuse(
        "not-permitted", "the linking service alone links");
      const seen = typeof i?.state === "string"
        ? await ctx.ledger.get(client, `state:${i.state}`) : undefined;
      const at = await clockMs(ctx);
      if (at === undefined) return noClock();
      if (!seen || seen.steps.used
        || at - Number(seen.steps.at) > STATE_MINUTES * 60_000
        || typeof i.code !== "string" || i.code.length < 4
        || i.code.length > 1000) return bad("the state or code is not "
        + "one this sign-in made, or it has lapsed");
      seen.steps.used = "1";
      await ctx.ledger.put(client, `state:${i.state}`, seen);
      const t = await tokenCall(ctx, client, { grant_type:
        "authorization_code", code: i.code,
        redirect_uri: seen.steps.redirect! });
      if (!t.ok) return t;
      return (snapLinks(ctx).link as (...a: unknown[]) => unknown)(cap,
        client, { platform: "snapchat", wayIn: "operator-app",
          credential: t.access, refreshToken: t.refresh,
          expiresIn: t.seconds, accountLabelData: i.accountLabelData,
          consents: i.consents, ...(i.expectedHandle
            ? { expectedHandle: i.expectedHandle } : {}) });
    },
  };
}
