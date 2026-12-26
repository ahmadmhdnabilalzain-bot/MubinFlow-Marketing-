// The ads run door over Zernio (LEDGER 4un, 5di): what each campaign
// spent and showed on a Gulf day, the pause, and the account's totals,
// all through the connector and all in dirhams (a figure in another
// currency is an error, never converted). A campaign is read or paused
// only when it is the one this order built for that platform: another
// order's or client's campaign id is refused, so the door cannot reach
// past the order. Nothing here starts or raises anything: the only
// change it can make is a pause.
import {
  AnswerLost, type AdsPlatform, type AdsRunPort, type AdsSeen,
  type AdsState,
} from "@payroll/marketing-worker-service";

/** Zernio's names of the platforms (docs.zernio.com, `platform` of the
 * status change: Meta ads are `facebook`, X ads `twitter`). */
export const ZERNIO_PLATFORM: Record<AdsPlatform, string> = {
  meta: "facebook", tiktok: "tiktok", google: "google",
  youtube: "google",
  snapchat: "snapchat", linkedin: "linkedin", x: "twitter",
  reddit: "reddit" };

/** What the door needs of the connector. */
export interface ZernioRun {
  campaignSpend(id: string, day?: string):
  Promise<{ spentAed: number; results: number }>;
  campaignInsights(id: string, day: string):
  Promise<{ clicks: number; impressions: number }>;
  pauseCampaign(id: string, platform: string, intent?: string):
  Promise<boolean>;
  campaignStatus?(id: string): Promise<AdsSeen>;
  accountTotals(adAccountId: string, platform: string, from: string,
    to: string): Promise<{ spendAed: number; reach: number;
      clicks: number; results: number }>;
}

/** This order's campaigns, a day at a time; no reach is summed, as
 * the same person may be reached on many days. */
async function own(z: ZernioRun, ids: string[], from: string, to: string) {
  const sum = { spendAed: 0, clicks: 0, results: 0 };
  for (let t = Date.parse(from); t <= Date.parse(to); t += 86_400_000) {
    const day = new Date(t).toISOString().substring(0, 10);
    for (const id of ids) {
      const spend = await z.campaignSpend(id, day);
      sum.spendAed += spend.spentAed;
      sum.results += spend.results;
      sum.clicks += (await z.campaignInsights(id, day)).clicks;
    }
  }
  return sum;
}

export function zernioRunDoor(z: ZernioRun, o: {
  state: (client: string, order: string) => Promise<AdsState | undefined>;
}): AdsRunPort {
  const mine = async (client: string, order: string, x: AdsPlatform,
    campaignId: string) => {
    const s = await o.state(client, order);
    // one of this order: the plan's own, or one a new plan retired
    if (!s || s.built[x]?.campaignId !== campaignId && !s.retired?.some(
      (r) => r.platform === x && r.campaignId === campaignId)) {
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
    status: async (client, order, x, campaignId) => {
      await mine(client, order, x, campaignId);
      return z.campaignStatus?.(campaignId) ?? "unknown";
    },
    pause: async (client, order, x, campaignId, intent) => {
      await mine(client, order, x, campaignId);
      const done = await z.pauseCampaign(campaignId, ZERNIO_PLATFORM[x],
        intent).catch((e: Error) => { throw new AnswerLost(e.message); });
      if (!done) {
        throw new Error(`${x}: the campaign was not paused`);
      }
    },
    // Before our plan starts (the baseline): the whole account, the
    // one the client linked for this platform (`/metrics/ad-accounts`).
    // From then on: only the campaigns of this order.
    totals: async (client, order, x, from, to) => {
      const s = await o.state(client, order);
      // a retired campaign never ran: it has no figures to ask for
      const ids = [s?.built[x]?.campaignId]
        .filter((id): id is string => !!id);
      if (s?.plan && from >= s.plan.startDate && ids.length) {
        return own(z, ids, from, to);
      }
      const acc = s?.linked.find((a) => a.platform === x && a.owned);
      if (!acc) throw new Error(`${x}: no linked ad account for this order`);
      if (!acc.adAccountId) throw new Error(`${x}: the ad account is not `
        + "known (none reached, or several and none chosen)");
      return z.accountTotals(acc.adAccountId, ZERNIO_PLATFORM[x], from, to);
    } };
}
