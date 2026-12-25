// The client's sign-in with Google for their ads (OAuth web-server
// flow, scope `adwords`, offline access), then the connector's `link`;
// and the one choice that follows: which ad account.
import {
  marketingHolds, marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import {
  ADS_SCOPE, makeFetchHttp,
} from "@payroll/marketing-connect-google";
import {
  GULF, keepSession, openGads, TIME_ZONE,
} from "./google-ads-session";
import type { GadsDeps } from "./google-ads-reader";
import { makeState, stateOk } from "./google-ads-state";
import {
  appOf, nowMs, redirectOk, type SignInDeps,
} from "./google-ads-signin";

export const GOOGLE_AUTHORIZE =
  "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN = "https://oauth2.googleapis.com/token";

const no = (m: string) => marketingRefuse("invalid-input", m);

export function googleAdsSignIn(d: SignInDeps & GadsDeps & {
  connector: MarketingConnector }) {
  return {
    async address(client: string, i: any) {
      const app = await appOf(d);
      if (!app.ok) return app;
      const now = await nowMs(d);
      if (Number.isNaN(now) || !redirectOk(d, i?.redirectUri)
        || typeof i.seat !== "string") return no("redirect or seat");
      const q = new URLSearchParams({ client_id: app.id,
        redirect_uri: i.redirectUri, response_type: "code",
        scope: ADS_SCOPE, access_type: "offline", prompt: "consent",
        state: makeState(app.secret, client, i.seat, now) });
      return { ok: true as const, url: `${GOOGLE_AUTHORIZE}?${q}` };
    },
    async complete(cap: unknown, client: string, i: any) {
      if (!marketingHolds(cap, "link")) return marketingRefuse(
        "not-permitted", "the linking service alone links");
      const app = await appOf(d);
      if (!app.ok) return app;
      if (!stateOk(app.secret, i?.state, client, i?.seat,
        await nowMs(d))) return no("the state is not one of this sign-in");
      if (i.error) return marketingRefuse("not-permitted",
        "the sign-in was refused at Google");
      const token = await exchange(d, app, String(i.code ?? ""));
      if (!token) return marketingRefuse("platform-error", "Google gave "
        + "no lasting sign-in; nothing was linked");
      return d.connector.link(cap as never, client, { platform:
        "google-ads", wayIn: "operator-app", credential: token,
      accountLabelData: "google-ads", consents: i.consents } as never);
    },
    /** The accounts the client may choose among, and what is chosen. */
    async accounts(client: string) {
      const o = await openGads(d, client);
      return o.ok ? marketingOk({ accounts: o.session.accounts
        .filter((a) => !a.manager), customer: o.session.customer,
      unread: o.session.unread ?? 0 }) : o;
    },
    /** The client's own choice: only an account their sign-in reaches. */
    async choose(cap: unknown, client: string, customer: string) {
      if (!marketingHolds(cap, "link")) return marketingRefuse(
        "not-permitted", "the linking service alone links");
      const o = await openGads(d, client);
      if (!o.ok) return o;
      const account = o.session.accounts.find((a) => a.id === customer
        && !a.manager);
      if (!account) return no("not an account of this sign-in");
      if (customer !== o.session.customer && await d.running?.(client)) {
        return no("a campaign of ours is running in the other account: "
          + "the account cannot be changed until it has stopped");
      }
      if (account.timeZone !== GULF) return no(TIME_ZONE);
      if (account.currency !== "AED") return no("this Google Ads account "
        + "is not in dirhams");
      return keepSession(d, client, { ...o.session, customer });
    },
  };
}

async function exchange(d: GadsDeps & SignInDeps,
  app: { id: string; secret: string }, code: string) {
  const uri = d.redirectUris[0]!;
  if (!code) return undefined;
  const http = d.http ?? makeFetchHttp(200_000);
  try {
    const r = await http({ method: "POST", url: TOKEN, headers: {
      "content-type": "application/x-www-form-urlencoded" }, body:
      new URLSearchParams({ code, client_id: app.id,
        client_secret: app.secret, redirect_uri: uri,
        grant_type: "authorization_code" }).toString() });
    const j = JSON.parse(new TextDecoder().decode(r.body)) as {
      refresh_token?: unknown };
    return r.status === 200 && typeof j.refresh_token === "string"
      && j.refresh_token.length >= 8 ? j.refresh_token : undefined;
  } catch { return undefined; }
}
