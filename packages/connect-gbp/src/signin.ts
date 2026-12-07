// The server's half of the client's sign-in with Google, from the OAuth
// pages (read 2026-12-07): the address to send the client to (offline
// access, so a refresh token comes back), the exchange of the code that
// comes back, then `link`. The OAuth client's id and secret come
// through the Secrets port (purpose `platform-app`). A grant stays
// until the client revokes it, unless Google says it is time-limited
// (`refresh_token_expires_in`); the answer is noted, never assumed.
import { randomBytes } from "node:crypto";
import {
  marketingHolds, marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { nowMs, type Ans } from "./call";
import { HOSTS, PLATFORM, SCOPE, type GbpCtx } from "./ctx";
import type { Want } from "./discover";
import { gbpLinks, keepOf } from "./link";
import { appOf, exchange } from "./oauth";

type Link = Parameters<MarketingConnector["link"]>;
const STATE_MINUTES = 10;
const bad = (m: string) => marketingRefuse("invalid-input", m);

const day = (ms: number, secs: number) =>
  new Date(ms + secs * 1000).toISOString().slice(0, 10);

/** The sign-in operations. */
export function gbpSignIn(ctx: GbpCtx) {
  const keep = keepOf(ctx);
  return {
    /** Where to send the client, and the `state` to check on return. */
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
      const q = new URLSearchParams({ client_id: app.id,
        redirect_uri: i.redirectUri, response_type: "code", scope: SCOPE,
        access_type: "offline", prompt: "consent", state });
      return marketingOk({ state, url: `${HOSTS.auth}?${q}` });
    },
    /** The code came back: exchange it, then link. */
    complete: async (cap: Link[0], client: string, i: {
      state: string; code: string; accountLabelData: string;
      consents: Link[2]["consents"] } & Want) => {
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
      const t = await exchange(ctx, client, { code: i.code,
        redirect_uri: seen.steps.redirect!,
        grant_type: "authorization_code" });
      if (!t.ok) return t;
      if (!t.refresh) return marketingRefuse("platform-error", "Google "
        + "gave no refresh token; the client should remove the app at "
        + "myaccount.google.com/permissions and sign in again");
      const out: any = await gbpLinks(ctx).link(cap, client, {
        platform: PLATFORM, wayIn: "operator-app", credential: t.refresh,
        accountLabelData: i.accountLabelData, consents: i.consents,
        ...(i.accountId ? { accountId: i.accountId } : {}),
        ...(i.locationId ? { locationId: i.locationId } : {}),
        ...(i.expectedTitle ? { expectedTitle: i.expectedTitle } : {}),
      } as never);
      if (!out.ok || t.refreshExpiresIn === undefined) return out;
      const lapsesOn = day(at, t.refreshExpiresIn);
      const c = await ctx.o.store.get(client, "connection", PLATFORM);
      if (c.ok) await keep(client, { ...c.record, lapsesOn }, c.version);
      return { ...out, lapsesOn };
    },
    /** Whether the grant is time-limited and lapses within
     * `withinDays`. A grant with no noted end counts as not due: the
     * page says it stays until revoked. */
    due: async (client: string, withinDays: number):
    Ans<{ due: boolean; lapsesOn?: string }> => {
      const c = await ctx.o.store.get(client, "connection", PLATFORM);
      if (!c.ok) return marketingRefuse("not-linked", "no connection");
      const on = c.record.lapsesOn;
      const at = await nowMs(ctx);
      if (at === undefined) return bad("the clock gave no time");
      return marketingOk({ due: on !== undefined
        && Date.parse(on) - at <= withinDays * 86_400_000,
      ...(on ? { lapsesOn: on } : {}) });
    },
  };
}
