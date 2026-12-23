// TikTok advertising, linked from its own sign-in (TikTok API for
// Business) and kept apart from the content link: its own application,
// its own token sealed under the `tiktok-ads` connection, and only the
// advertiser accounts that sign-in named. Nothing made for content
// reaches advertising, and the reverse.
import { MarketingConnection } from "@payroll/contract";
import {
  marketingHolds, marketingIsPlainText, marketingOk, marketingRefuse,
  type MarketingConnector,
} from "@payroll/marketing/marketing";
import type { Ans } from "./api";
import type { TtCtx } from "./ctx";
import { keepOf } from "./link";
import { forgetSecret, nowMs, openRaw, sealSession } from "./session";
import { exchangeBusinessCode } from "./signin-business";
import { makeState, takeState } from "./signin-state";

export const ADS_PLATFORM = "tiktok-ads";
/** The advertiser authorisation address. Not confirmed against
 * TikTok's page: check it against the address the app's own settings
 * give before the first client signs in. */
const AUTHORIZE = "https://business-api.tiktok.com/portal/auth";
type Link = Parameters<MarketingConnector["link"]>;
const bad = (m: string) => marketingRefuse("invalid-input", m);

/** The client's advertising link, if it is live. */
export async function openAds(ctx: TtCtx, client: string) {
  const o = await openRaw(ctx, client, ADS_PLATFORM);
  if (!o.ok) return o.code === "not-linked" ? marketingRefuse(
    "not-linked", "TikTok advertising is not linked") : o;
  const at = await nowMs(ctx);
  if (at === undefined) return marketingRefuse("platform-error",
    "the clock gave no time, so no call was made");
  const until = o.session.accessAt;
  if (until !== undefined && until <= at) return marketingRefuse(
    "token-lapsed", "the advertising token has lapsed; sign in again");
  return o;
}

/** Refuses an advertiser account this client's sign-in did not name. */
export const notTheirs = (held: string[] | undefined, id: unknown) =>
  held?.includes(String(id)) ? undefined : marketingRefuse(
    "not-permitted", "that advertiser account is not one this client "
      + "linked");

async function businessApp(ctx: TtCtx): Ans<{ id: string;
  secret: string }> {
  const a = ctx.o.businessApp;
  if (!a) return marketingRefuse("not-linked", "the advertising "
    + "application's id and secret were not given");
  const [id, sec] = await Promise.all([
    ctx.o.secrets.open(a.holder, a.idRef, a.adapter),
    ctx.o.secrets.open(a.holder, a.secretRef, a.adapter)]);
  if (!id.ok || !sec.ok) return marketingRefuse("not-linked", "the "
    + "advertising application's id or secret could not be opened");
  ctx.known.add(sec.value);
  return marketingOk({ id: id.value, secret: sec.value });
}

type Grant = { accessToken: string; scopes?: string[];
  refreshToken?: string; accessAt?: number; refreshAt?: number };

async function keepAds(ctx: TtCtx, client: string, g: Grant,
  advertiser: string, i: { accountLabelData: string;
    consents: Link[2]["consents"]; readOnly?: boolean }) {
  const sealed = await sealSession(ctx, client, { v: 1,
    access: g.accessToken, openId: "business", advertisers: [advertiser],
    ...(g.scopes ? { scopes: g.scopes } : {}),
    ...(i.readOnly ? { readOnly: true } : {}),
    ...(g.refreshToken ? { refresh: g.refreshToken } : {}),
    ...(g.accessAt ? { accessAt: g.accessAt } : {}),
    ...(g.refreshAt ? { refreshAt: g.refreshAt } : {}) });
  if (!sealed.ok) return sealed;
  const old = await ctx.o.store.get(client, "connection", ADS_PLATFORM);
  const at = new Date(await nowMs(ctx) ?? 0).toISOString();
  const rec = MarketingConnection.safeParse({ client,
    platform: ADS_PLATFORM, wayIn: "operator-app", state: "linked",
    secretRef: sealed.ref, consents: i.consents, updatedAt: at,
    accountLabelData: `${i.accountLabelData.slice(0, 150)} - advertiser `
      + advertiser });
  const out = rec.success ? await keepOf(ctx)(client, rec.data,
    old.ok ? old.version : undefined) : bad("the connection fails its "
    + "schema");
  const gone = await forgetSecret(ctx, client, out.ok
    ? (old.ok ? old.record.secretRef : undefined) : sealed.ref);
  return gone.ok ? out : gone;
}

/** The server's half of the advertising sign-in. */
export function tiktokAdsSignIn(ctx: TtCtx) {
  return {
    /** Where to send the client, and the `state` to check on return. */
    address: async (client: string, i: { redirectUri: string;
      seat: string }): Ans<{ url: string; state: string }> => {
      const app = await businessApp(ctx);
      if (!app.ok) return app;
      const s = await makeState(ctx, client, "ads-state", i);
      if (!s.ok) return s;
      const q = new URLSearchParams({ app_id: app.id, state: s.state,
        redirect_uri: i.redirectUri });
      return marketingOk({ state: s.state, url: `${AUTHORIZE}?${q}` });
    },
    /** The code came back: check the state, exchange, and link the one
     * advertiser account the client entered. */
    complete: async (cap: Link[0], client: string, i: { state: string;
      authCode: string; seat: string; advertiserId: string;
      accountLabelData: string; consents: Link[2]["consents"];
      readOnly?: boolean }) => {
      if (!marketingHolds(cap, "link")) return marketingRefuse(
        "not-permitted", "the linking service alone links");
      if (!/^\d{1,30}$/.test(String(i?.advertiserId))
        || typeof i.accountLabelData !== "string"
        || !marketingIsPlainText(i.accountLabelData)) {
        return bad("the advertiser account the client entered, and a "
          + "label");
      }
      if (!await takeState(ctx, client, "ads-state", i)
        || typeof i.authCode !== "string" || i.authCode.length < 4) {
        return bad("the state or code is not one this sign-in made, or "
          + "it has lapsed");
      }
      const app = await businessApp(ctx);
      if (!app.ok) return app;
      const t = await exchangeBusinessCode(ctx.o, { client, appId: app.id,
        appSecret: app.secret, authCode: i.authCode });
      if (!t.ok) return t;
      if (!t.grant.advertiserIds.includes(i.advertiserId)) {
        return bad("this sign-in does not reach that advertiser account");
      }
      return keepAds(ctx, client, t.grant, i.advertiserId, i);
    },
  };
}
