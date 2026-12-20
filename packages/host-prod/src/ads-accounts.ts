// The ads order's accounts door (CAM-17, LEDGER 4gm, 4rw): the client's
// own linked ad accounts, and one connect page for each platform they
// ticked. The page asks for the rights to ads, comments and messages
// only; no password is ever asked (the client signs in on the platform's
// own page); an account that is not the client's own is never `owned`.
import type { AdsAccountsPort, AdsLinked, AdsPlatform }
  from "@payroll/marketing-worker-service";
import type { MarketingAdsForm } from "@payroll/contract";
import {
  adsConnectIn, adsPlatformOf, createZernio, ownsAds, type Http,
  type LinkedAccount,
} from "@payroll/marketing-connect-zernio";
import type { ProdHost } from "./build";
import { adsFormStore } from "./ads-form";

/** The two Zernio calls this door uses; a test or a recorded run
 * stands in for each one. */
export type AdsZernio = {
  connect(i: ReturnType<typeof adsConnectIn>): Promise<string>;
  accounts(profileId: string): Promise<LinkedAccount[]>;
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

/** The accounts door over the host's Zernio client and form record. */
export function adsAccountsPort(d: AdsAccountsDeps): AdsAccountsPort & {
  /** One button for each ticked platform, in the form's order. */
  buttons(client: string, order: string): Promise<AdsConnectButton[]>;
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
      const rows = await d.zernio.accounts(profileId);
      return rows.flatMap((a) => {
        const platform = adsPlatformOf(a) as AdsPlatform | null;
        return platform ? [{ platform, accountId: a.accountId,
          username: a.username,
          owned: ownsAds(a, profileId, agency) }] : [];
      });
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
  return adsAccountsPort({ zernio, form: (order) => forms.read(order),
    profileOf: (client, order) => zernio.createProfile({ name: client,
      externalId: `${client}/${order}` }),
    redirectUrl: () => adsReturnUrl(origin),
    agencyAccountIds: z.agencyAccountIds });
}
