// The client's own connected accounts (LEDGER 5di): the agency posts
// and runs ads only through accounts the client linked into the
// client's own profile, never through an account of ours. Pure: the
// requests and the reading of the answers; `client.ts` sends them.
import {
  auth, ZERNIO_API, type ConnectIn, type Req, type ZernioArea,
} from "./rules";

export type LinkedAccount = { accountId: string; platform: string;
  username: string; profileId: string; ads: boolean };

const TO_MARKETING: Record<string, string> = { twitter: "x",
  googlebusiness: "google-business-profile" };
const TO_ZERNIO: Record<string, string> = Object.fromEntries(
  Object.entries(TO_MARKETING).map(([z, m]) => [m, z]));
/** Our name of a platform (the contract's), from Zernio's. */
export const canonPlatform = (p: string) =>
  TO_MARKETING[p.toLowerCase()] ?? p.toLowerCase();
/** Zernio's name of a platform, from ours. */
export const zernioPlatform = (p: string) => TO_ZERNIO[p] ?? p;

/** One profile for each client brand, made once: the external id is the
 * agency's own client code and the key makes a second call the same. */
export const profileRequest = (key: string, i: { name: string;
  externalId: string }): Req => ({ method: "POST", url:
  `${ZERNIO_API}/profiles`, headers: { ...auth(key), "content-type":
  "application/json", "idempotency-key": `profile:${i.externalId}` },
body: JSON.stringify(i) });

export const accountsRequest = (key: string, profileId: string): Req =>
  ({ method: "GET", headers: auth(key),
    url: `${ZERNIO_API}/accounts?${new URLSearchParams({ profileId })}` });

/** The ad accounts the client's ads connections reach. Docs: https://
 * docs.zernio.com/v2 (`GET /v2/ad-accounts`, openapi-v2.yaml
 * `listAdAccounts`, read 2026-12-21): filter by `profileId` and
 * `platform` (Meta is `facebook`); each row's `id` is the Zernio ad
 * account id that `/ad-accounts/{id}/...` and `/metrics/ad-accounts`
 * take, and `platformAdAccountId` is the platform's own (`act_...`). */
export const adAccountsRequest = (key: string, i: { profileId: string;
  platform: string }): Req => ({ method: "GET", headers: auth(key),
  url: `${ZERNIO_API}/ad-accounts?${new URLSearchParams({
    profileId: i.profileId, platform: i.platform, limit: "100" })}` });

export type AdAccount = { id: string; platform: string;
  platformAdAccountId: string; currency: string | null };

/** The ad accounts an answer lists; a row with no ids is dropped. */
export function readAdAccounts(body: unknown): AdAccount[] {
  const rows = (body as { data?: unknown } | null)?.data;
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((r: Record<string, unknown>) => {
    const id = str(r?.id), platformAdAccountId = str(r?.platformAdAccountId);
    if (!id || !platformAdAccountId) return [];
    return [{ id, platform: str(r.platform), platformAdAccountId,
      currency: typeof r.currency === "string" ? r.currency : null }];
  });
}

const str = (v: unknown) => typeof v === "string" ? v : "";

/** The accounts an answer lists; a row with no id is dropped. */
export function readAccounts(body: unknown): LinkedAccount[] {
  // v2 answers `{ data: [...] }` (docs.zernio.com/v2, `GET /v2/
  // accounts`, read 2026-12-21); `accounts` is the older shape
  const b = body as { data?: unknown; accounts?: unknown } | null;
  const rows = b?.data ?? b?.accounts;
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((r: Record<string, unknown>) => {
    const accountId = str(r?.accountId ?? r?.id);
    if (!accountId) return [];
    return [{ accountId, platform: canonPlatform(str(r.platform)),
      username: str(r.username), profileId: str(r.profileId),
      ads: r.ads === true }];
  });
}

export type Target = { platform: string; accountId: string };

/** Why a post may not go to these targets, or null: each must be one
 * of the client's linked accounts, in the client's profile, and never
 * one of the agency's own. */
export function targetFault(targets: readonly Target[],
  linked: readonly LinkedAccount[], profileId: string,
  agencyAccountIds: readonly string[] = []): string | null {
  for (const t of targets) {
    if (agencyAccountIds.includes(t.accountId)) {
      return `${t.accountId} is an account of the agency`;
    }
    const own = linked.find((a) => a.accountId === t.accountId);
    if (!own) return `${t.accountId} is not linked by the client`;
    if (own.profileId !== profileId) {
      return `${t.accountId} is in another profile`;
    }
    if (own.platform !== t.platform.toLowerCase()) {
      return `${t.accountId} is not a ${t.platform} account`;
    }
  }
  return null;
}

// --- The ads management service's accounts (LEDGER 4gm, 4un): one
// connect for each platform the client ticked, asking for the rights
// to ads, comments and messages and nothing else. No password is ever
// asked: the client signs in on the platform's own page.
export const ADS_AREAS: readonly ZernioArea[] =
  ["ads", "comments", "messaging"];

/** Zernio's connect name for each platform of the ads form: the ads
 * connections of `POST /v2/connections` (docs.zernio.com/v2, read
 * 2026-12-21): `metaads`, `tiktokads`, `googleads`, `snapchatads`,
 * `linkedinads`, `xads`; `redditads` from
 * docs.zernio.com/platforms/reddit-ads, read 2026-12-25. */
const ADS_CONNECT: Record<string, string> = { meta: "metaads",
  tiktok: "tiktokads", google: "googleads",
  youtube: "googleads", snapchat: "snapchatads",
  linkedin: "linkedinads", x: "xads", reddit: "redditads" };
const ADS_BACK: Record<string, string> = Object.fromEntries(
  Object.entries(ADS_CONNECT).filter(([a]) => a !== "youtube")
    .map(([a, z]) => [z, a]));
// YouTube ads are bought from a Google Ads account too: the account
// reads back as Google's, and the accounts door offers it to both

/** The connect call of one ticked platform, with the ads rights. */
export function adsConnectIn(i: { platform: string; profileId: string;
  redirectUrl: string }): ConnectIn {
  const platform = ADS_CONNECT[i.platform];
  if (!platform) throw new Error(`no ads connect for ${i.platform}`);
  return { platform, profileId: i.profileId,
    redirectUrl: i.redirectUrl, areas: ADS_AREAS, welcome: true };
}

/** An account that can run ads, named by the ads form's platform. */
export function adsPlatformOf(a: LinkedAccount): string | null {
  const p = ADS_BACK[canonPlatform(a.platform)]
    ?? ADS_BACK[zernioPlatform(a.platform)];
  return p && (a.ads || /ads$/.test(a.platform)) ? p : null;
}

/** Whether an ad account is the client's own: in the client's profile
 * and never one of the agency's. */
export const ownsAds = (a: LinkedAccount, profileId: string,
  agencyAccountIds: readonly string[] = []): boolean =>
  a.profileId === profileId && !agencyAccountIds.includes(a.accountId);
