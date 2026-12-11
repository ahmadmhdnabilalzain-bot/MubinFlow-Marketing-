// TikTok for Business sign-in, the second half: the authorisation
// code a client's consent returned, exchanged for an advertiser
// access token. Source: TikTok API for Business, "Obtain an
// advertiser access token"
// (business-api.tiktok.com/portal/docs/obtain-an-advertiser-access-
// token/v2.0), read 2026-12-11. POST /open_api/v2.0/oauth2/
// access_token/ with a JSON body {app_id, secret, auth_code,
// is_long_term?, return_advertiser_ids?}; the code is valid one hour
// and works once. Answer: {code, message, subcode, request_id, data:
// {access_token, advertiser_ids: string[], scope: number[]}}; a
// short-term token (24 hours) adds refresh_token, expires_in and
// refresh_token_expires_in (seconds). `code` 0 is success. The
// app secret is the caller's: nothing here stores or logs it.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode,
} from "@payroll/marketing/marketing";
import { scrub, send, type Json } from "./api";
import type { TikTokOptions, TtCtx } from "./ctx";
import { fetchHttp, withTimeout } from "./http";
import { memoryLedger } from "./ledger";
import { nowMs, scopesOf } from "./session";

export const BUSINESS_TOKEN_URL =
  "https://business-api.tiktok.com/open_api/v2.0/oauth2/access_token/";

/** What the host gives; the secret is opened by the caller. */
export type BusinessExchange = {
  client: string; appId: string; appSecret: string; authCode: string;
  /** false asks for a 24-hour token with a refresh token. TikTok's
   * default, a token that does not expire, if unset. */
  longTerm?: boolean;
};

/** The token and what it reaches. Numeric scope ids stay strings. */
export type BusinessGrant = {
  accessToken: string; advertiserIds: string[];
  /** Scope ids, for example "4"; undefined if none was named. */
  scopes?: string[]; refreshToken?: string;
  /** When (ms since 1970) each token stops, for a short-term one. */
  accessAt?: number; refreshAt?: number;
};

type Ans = Promise<MarketingAnswer<{ grant: BusinessGrant },
  MarketingConnectorCode>>;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const isAdvertiser = (v: unknown): v is string =>
  typeof v === "string" && /^\d{1,30}$/.test(v);
const present = (v: unknown) => typeof v === "string" && v.length > 0
  && v.length <= 512;

/** Scope ids can pass 2^53 (7043626160646946818): quote any long
 * whole number before the answer is read, so none loses a digit. */
const quoteBig = (t: string) =>
  t.replace(/(?<=[[,:]\s*)(\d{16,})(?=\s*[,\]}])/g, '"$1"');

function grantOf(j: Json, at: number): BusinessGrant | undefined {
  const d = j.data as Json | undefined;
  const ids = d?.advertiser_ids;
  if (!d || typeof d.access_token !== "string"
    || d.access_token.length < 8) return undefined;
  if (ids !== undefined && !(Array.isArray(ids)
    && ids.every(isAdvertiser))) return undefined;
  const sc = scopesOf(d.scope);
  const secs = (n: unknown) => Number(n) > 0 ? at + Number(n) * 1000
    : undefined;
  const a = secs(d.expires_in), f = secs(d.refresh_token_expires_in);
  return { accessToken: d.access_token,
    advertiserIds: (ids ?? []) as string[],
    ...(sc ? { scopes: sc } : {}),
    ...(typeof d.refresh_token === "string"
      ? { refreshToken: d.refresh_token } : {}),
    ...(a ? { accessAt: a } : {}), ...(f ? { refreshAt: f } : {}) };
}

/** Exchanges an authorisation code for an advertiser token. The
 * secret and the code are scrubbed from every refusal. */
export async function exchangeBusinessCode(
  o: Pick<TikTokOptions, "clock" | "http" | "timeoutMs" | "maxBytes">,
  i: BusinessExchange): Ans {
  if (![i.client, i.appId, i.appSecret, i.authCode].every(present)) {
    return bad("the client, app id, app secret and code are all needed");
  }
  const ctx = { o, http: withTimeout(o.http ?? fetchHttp,
    o.timeoutMs ?? 30_000), blocked: new Map(), known: new Set(),
  ledger: memoryLedger(), flying: new Map() } as unknown as TtCtx;
  const r = await send(ctx, { client: i.client }, "", { method: "POST",
    url: BUSINESS_TOKEN_URL, noAuth: true, text: quoteBig,
    json: { app_id: i.appId,
      secret: i.appSecret, auth_code: i.authCode,
      return_advertiser_ids: true,
      ...(i.longTerm === undefined ? {} : { is_long_term: i.longTerm }),
    } }, [i.appSecret, i.authCode]);
  if (!r.ok) return r;
  const said = (m: unknown) => scrub(`TikTok said: ${r.json.code} `
    + String(m ?? "").slice(0, 300), [i.appSecret, i.authCode]);
  if (r.json.code !== 0) return marketingRefuse("platform-error",
    said(r.json.message));
  const at = await nowMs(ctx);
  const g = at === undefined ? undefined : grantOf(r.json, at);
  if (!g) return marketingRefuse("platform-error", "TikTok gave no "
    + "usable token");
  ctx.known.add(g.accessToken);
  return marketingOk({ grant: g });
}
