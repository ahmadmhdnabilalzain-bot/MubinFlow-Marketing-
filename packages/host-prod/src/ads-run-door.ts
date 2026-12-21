// The ads run door over Zernio (LEDGER 4un, 4rw): what each campaign
// spent and showed on a Gulf day, the pause, and the account's totals,
// all through the connector and all in dirhams (a figure in another
// currency is an error, never converted). A campaign is read or paused
// only when it is the one this order built for that platform: another
// order's or client's campaign id is refused, so the door cannot reach
// past the order. Nothing here starts or raises anything: the only
// change it can make is a pause.
import type {
  AdsPlatform, AdsRunPort, AdsState,
} from "@payroll/marketing-worker-service";

/** Zernio's names of the platforms (docs.zernio.com, `platform` of the
 * status change: Meta ads are `facebook`, X ads `twitter`). */
export const ZERNIO_PLATFORM: Record<AdsPlatform, string> = {
  meta: "facebook", tiktok: "tiktok", google: "google",
  snapchat: "snapchat", linkedin: "linkedin", x: "twitter",
  pinterest: "pinterest" };

/** What the door needs of the connector. */
export interface ZernioRun {
  campaignSpend(id: string, day?: string):
  Promise<{ spentAed: number; results: number }>;
  campaignInsights(id: string, day: string):
  Promise<{ clicks: number; impressions: number }>;
  pauseCampaign(id: string, platform: string): Promise<boolean>;
  accountTotals(adAccountId: string, platform: string, from: string,
    to: string): Promise<{ spendAed: number; reach: number;
      clicks: number; results: number }>;
}

export function zernioRunDoor(z: ZernioRun, o: {
  state: (client: string, order: string) => Promise<AdsState | undefined>;
}): AdsRunPort {
  const mine = async (client: string, order: string, x: AdsPlatform,
    campaignId: string) => {
    const s = await o.state(client, order);
    if (!s || s.built[x]?.campaignId !== campaignId) {
      throw new Error(`${x}: not a campaign of this order`);
    }
    return s;
  };
  return {
    spend: async (client, order, x, campaignId, day) => {
      await mine(client, order, x, campaignId);
      const r = await z.campaignSpend(campaignId, day);
      return { spentAed: r.spentAed, results: r.results };
    },
    insights: async (client, order, x, campaignId, day) => {
      await mine(client, order, x, campaignId);
      return z.campaignInsights(campaignId, day);
    },
    pause: async (client, order, x, campaignId) => {
      await mine(client, order, x, campaignId);
      if (!await z.pauseCampaign(campaignId, ZERNIO_PLATFORM[x])) {
        throw new Error(`${x}: the campaign was not paused`);
      }
    },
    // The account's own figures: the Zernio account the client linked
    // for this platform (docs: `/metrics/ad-accounts`, read per account).
    totals: async (client, order, x, from, to) => {
      const s = await o.state(client, order);
      const acc = s?.linked.find((a) => a.platform === x && a.owned);
      if (!acc) throw new Error(`${x}: no linked ad account for this order`);
      if (!acc.adAccountId) throw new Error(`${x}: the ad account is not `
        + "known (none reached, or several and none chosen)");
      return z.accountTotals(acc.adAccountId, ZERNIO_PLATFORM[x], from, to);
    } };
}
