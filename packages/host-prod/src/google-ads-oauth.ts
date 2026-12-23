// The client's sign-in with Google for their ads (OAuth web-server
// flow, scope `adwords`, offline access), then the connector's `link`;
// and the two choices that follow: which ad account, and the words of
// their search ads.
import {
  marketingHolds, marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import {
  ADS_SCOPE, AD_LIMITS, makeFetchHttp,
} from "@payroll/marketing-connect-google";
import {
  GULF, keepSession, openGads, TIME_ZONE, type GadsWords,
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
      words: o.session.words }) : o;
    },
    /** The client's own choice: only an account their sign-in reaches. */
    async choose(cap: unknown, client: string, customer: string,
      words: GadsWords) {
      if (!marketingHolds(cap, "link")) return marketingRefuse(
        "not-permitted", "the linking service alone links");
      const o = await openGads(d, client);
      if (!o.ok) return o;
      if (!o.session.accounts.some((a) => a.id === customer
        && !a.manager)) return no("not an account of this sign-in");
      const bad = wordsWhy(words);
      if (bad) return no(bad);
      if (customer !== o.session.customer && await d.running?.(client)) {
        return no("a campaign of ours is running in the other account: "
          + "the account cannot be changed until it has stopped");
      }
      const account = o.session.accounts.find((a) => a.id === customer)!;
      if (account.timeZone !== GULF) return no(TIME_ZONE);
      const same = JSON.stringify(words) === JSON.stringify(o.session.words);
      if (!same && await d.built?.(client, customer)) {
        return no("the campaign is already made at Google, so its words "
          + "can no longer be changed here");
      }
      return keepSession(d, client, { ...o.session, customer, words });
    },
  };
}

/** Why the client's words cannot make a search ad, or null. */
export function wordsWhy(w: GadsWords): string | null {
  const L = AD_LIMITS;
  const fits = (xs: string[], [lo, hi]: readonly number[], n: number) =>
    xs.length >= lo! && xs.length <= hi!
    && xs.every((x) => x.trim() !== "" && [...x].length <= n);
  if (!/^https:\/\/[^\s]+$/.test(w.finalUrl)) return "page";
  if (!fits(w.keywords, [1, 50], L.keywordChars)) return "keywords";
  if (!fits(w.headlines, L.headlines, L.headlineChars)) return "headlines";
  if (!fits(w.descriptions, L.descriptions, L.descriptionChars)) {
    return "descriptions";
  }
  return null;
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
