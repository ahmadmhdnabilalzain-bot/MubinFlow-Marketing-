// The ads order's accounts door (CAM-17, LEDGER 4gm, 5di): the client's
// own linked ad accounts, and one connect page for each platform they
// ticked. The connector takes no scopes for an ads connection (its
// rules.ts), so the platform's own sign-in sets them; no password is
// ever asked (the client signs in on the platform's
// own page); an account that is not the client's own is never `owned`.
import type { AdsAccountsPort, AdsLinked, AdsPlatform, ReplyDoor }
  from "@payroll/marketing-worker-service";
import type { MarketingAdsForm } from "@payroll/contract";
import {
  adsConnectIn, adsPlatformOf, createZernio, ownsAds, statusPlatformOf,
  type Http,
  type LinkedAccount,
} from "@payroll/marketing-connect-zernio";
import type { ProdHost } from "./build";
import { adsFormStore } from "./ads-form";
import { pgRecords } from "./kv";

/** The comment and message doors wired on a running host: none yet. The
 * connect page names only the rights of a door listed here. */
export const ADS_WIRED_DOORS: Partial<Record<AdsPlatform, ReplyDoor>> = {};

/** Where the marks of ads accounts are kept, by profile. */
const MARKS = "ads-linked";

/** The two Zernio calls this door uses; a test or a recorded run
 * stands in for each one. */
export type AdsZernio = {
  connect(i: ReturnType<typeof adsConnectIn>): Promise<string>;
  accounts(profileId: string): Promise<LinkedAccount[]>;
  /** The ad accounts the profile's connections reach, by Zernio's own
   * platform name (Meta is `facebook`). */
  adAccounts?(profileId: string, platform: string): Promise<{ id: string;
    platformAdAccountId: string }[]>;
};

export type AdsAccountsDeps = {
  zernio: AdsZernio;
  /** The order's record (CAM-03). */
  form(order: string): Promise<MarketingAdsForm | undefined>;
  /** The client's own profile at Zernio for the order. */
  profileOf(client: string, order: string): Promise<string>;
  /** Where the platform sends the client back to. */
  redirectUrl(order: string, platform: AdsPlatform): string;
  /** The agency's own accounts: never the client's. */
  agencyAccountIds?: readonly string[];
  /** The accounts the client came back from the ads connect with, by
   * the client's profile: the return page marks them, so that an
   * account is seen as an ads account (`ads: true`) once linked. */
  marks?: { get(profileId: string): Promise<string[]>;
    add(profileId: string, accountId: string): Promise<void> };
  /** The client's own ads orders, to check a return against. */
  ordersOf?(client: string): Promise<string[]>;
};

/** The order's record, only when it is this client's own. */
async function ownForm(d: AdsAccountsDeps, client: string,
  order: string): Promise<MarketingAdsForm> {
  const f = await d.form(order);
  if (!f) throw new Error(`no ads form for order ${order}`);
  if (f.client !== client) throw new Error("the order is another client's");
  return f;
}

export type AdsConnectButton = { platform: AdsPlatform; url: string };

/** What the platform's return brings: the profile and the account. */
export type AdsReturn = { profileId: string; accountId: string };

/** The Zernio ad account of a linked ads account: the one the client
 * named on the form (the platform's own id, `act_...`), else the only
 * one the profile reaches; with several and none named, none is chosen
 * (never a guess). Zernio's id is what the metrics and the boosts take
 * (docs.zernio.com/v2, `GET /v2/ad-accounts`). */
async function adAccountOf(d: AdsAccountsDeps, profileId: string,
  platform: AdsPlatform, chosen: string | null): Promise<string | undefined> {
  if (!d.zernio.adAccounts) return undefined;
  const all = await d.zernio.adAccounts(profileId,
    statusPlatformOf(platform) ?? platform).catch(() => []);
  const hit = chosen ? all.find((x) => x.platformAdAccountId === chosen)
    : all.length === 1 ? all[0] : undefined;
  return hit?.id;
}

/** The accounts door over the host's Zernio client and form record. */
export function adsAccountsPort(d: AdsAccountsDeps): AdsAccountsPort & {
  /** One button for each ticked platform, in the form's order. */
  buttons(client: string, order: string): Promise<AdsConnectButton[]>;
  /** The client came back from an ads connect: the account is marked
   * as an ads account, only when the profile is the client's own for
   * one of the client's ads orders that `may` lets through: the paid. */
  returned(client: string, r: AdsReturn,
    may: (order: string) => Promise<boolean>): Promise<boolean>;
} {
  const agency = d.agencyAccountIds ?? [];
  const connectUrl = async (client: string, order: string,
    platform: AdsPlatform) => {
    const f = await ownForm(d, client, order);
    if (!f.platforms.some((p) => p.platform === platform)) {
      throw new Error(`${platform} is not ticked on this order`);
    }
    return d.zernio.connect(adsConnectIn({ platform,
      profileId: await d.profileOf(client, order),
      redirectUrl: d.redirectUrl(order, platform) }));
  };
  return {
    connectUrl,
    async linked(client, order): Promise<AdsLinked[]> {
      await ownForm(d, client, order);
      const profileId = await d.profileOf(client, order);
      const marked = await d.marks?.get(profileId) ?? [];
      const rows = (await d.zernio.accounts(profileId)).map((a) =>
        marked.includes(a.accountId) ? { ...a, ads: true } : a);
      const f = await d.form(order);
      const out: AdsLinked[] = [];
      for (const a of rows) {
        const platform = adsPlatformOf(a) as AdsPlatform | null;
        if (!platform) continue;
        const owned = ownsAds(a, profileId, agency);
        const adAccountId = owned ? await adAccountOf(d, profileId,
          platform, f?.platforms.find((p) => p.platform === platform)
            ?.adAccount ?? null) : undefined;
        const row = { platform, accountId: a.accountId,
          username: a.username, owned };
        out.push({ ...row, ...(adAccountId ? { adAccountId } : {}) });
        // a Google Ads account also buys the client's YouTube ads
        if (platform !== "google" || !owned) continue;
        const yt = await adAccountOf(d, profileId, platform,
          f?.platforms.find((p) => p.platform === "youtube")
            ?.adAccount ?? null);
        out.push({ ...row, platform: "youtube",
          ...(yt ? { adAccountId: yt } : {}) });
      }
      return out;
    },
    async returned(client, r, may) {
      for (const order of await d.ordersOf?.(client) ?? []) {
        if (!await may(order)) continue;
        if (await d.profileOf(client, order) !== r.profileId) continue;
        await d.marks?.add(r.profileId, r.accountId);
        return true;
      }
      return false;
    },
    async buttons(client, order) {
      const f = await ownForm(d, client, order);
      return Promise.all(f.platforms.map(async (p) => ({
        platform: p.platform,
        url: await connectUrl(client, order, p.platform) })));
    },
  };
}

/** Where the platform sends the client back to: the app's own origin
 * (a path or a trailing slash on the configured address is dropped). */
export const adsReturnUrl = (origin: string) =>
  `${new URL(origin).origin}/client/connect/zernio/return`;

const PROFILES = "ads-profile";

/** The client's profile at Zernio, made once for the client (not for
 * each order) and its id kept: a second order, or a second process,
 * finds it. Two processes that make it at once keep the first id. */
export function keptProfile(rec: { get<T>(c: string, k: string):
  Promise<T | undefined>; putIfAbsent(c: string, k: string, v: unknown):
  Promise<boolean> }, zernio: { createProfile(i: { name: string;
  externalId: string }): Promise<string> }) {
  return async (client: string, _order?: string): Promise<string> => {
    const kept = await rec.get<string>(PROFILES, client);
    if (kept) return kept;
    const id = await zernio.createProfile({ name: client,
      externalId: client });
    return await rec.putIfAbsent(PROFILES, client, id) ? id
      : await rec.get<string>(PROFILES, client) ?? id;
  };
}

/** The door over a running host: the host's own Zernio key from the
 * vault, the form record from the database, the client's profile (made
 * once; a second call finds it). Off, with the reason, when the
 * connector is off or unnamed; nothing is sent then. */
export async function adsAccountsOver(h: ProdHost, o: { http?: Http } = {}):
Promise<ReturnType<typeof adsAccountsPort> | { off: string }> {
  const z = h.config.vendors.zernio;
  const origin = h.config.app?.origin;
  if (!z.on || !z.keySecret) return { off: "the connector is off" };
  if (!origin) return { off: "app.origin is not set" };
  const key = await h.vault.open(z.keySecret);
  if (!key) return { off: "the connector's key is not stored" };
  const zernio = createZernio({ apiKey: key,
    ...(o.http ? { http: o.http } : {}) });
  const forms = adsFormStore(h.db, h.time.iso);
  const rec = pgRecords(h.db, h.time.iso);
  return adsAccountsPort({ zernio, form: (order) => forms.read(order),
    marks: { get: async (p) => await rec.get<string[]>(MARKS, p) ?? [],
      add: async (p, a) => {
        const now = await rec.get<string[]>(MARKS, p) ?? [];
        if (!now.includes(a)) await rec.put(MARKS, p, [...now, a]);
      } },
    ordersOf: async (client) => (await Promise.all((await forms.orders())
      .map(async (o) => [o, await forms.read(o)] as const)))
      .filter(([, f]) => f?.client === client).map(([o]) => o),
    profileOf: keptProfile(rec, zernio),
    redirectUrl: () => adsReturnUrl(origin),
    agencyAccountIds: z.agencyAccountIds });
}
