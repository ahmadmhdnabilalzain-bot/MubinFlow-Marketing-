// What a spend read asks for, and whose spend a row is. An advertising
// platform is read when it is linked by its own name or when we hold a
// campaign made on it, in the ad account that campaign's plan names; a
// row's platform campaign id is turned back into our campaign's id.
import { MarketingAdPlatformId } from "@payroll/contract";
import type { MarketingSyncPorts } from "./sync-types";

type Platform = MarketingAdPlatformId;

export type MarketingSpendTargets = {
  /** Each platform to read, with the ad accounts to read it in; no
   * account named means the connector knows its own. */
  accounts: Map<Platform, (string | undefined)[]>;
  /** Our campaign for a platform's own campaign id, if we made it. */
  ours(platform: string, campaign: string): string | undefined;
};

/** The plan settings that name an ad account, one per adapter. */
const ACCOUNT_KEYS = ["adAccount", "advertiserId", "customer"];

async function accountOf(p: MarketingSyncPorts, client: string,
  spec: string): Promise<string | undefined> {
  const r = await p.store.get(client, "campaign-spec", spec);
  const s = r.ok ? r.record.platform.settings as Record<string, unknown>
    : {};
  const v = ACCOUNT_KEYS.map((k) => s[k]).find((x) => typeof x === "string");
  return v as string | undefined;
}

export async function syncSpendTargets(p: MarketingSyncPorts,
  client: string): Promise<MarketingSpendTargets> {
  const found = new Map<Platform, Set<string>>();
  const of = (k: Platform) => found.get(k)
    ?? found.set(k, new Set()).get(k)!;
  const links = await p.store.list(client, "connection");
  for (const { record } of links.ok ? links.records : []) {
    const ad = MarketingAdPlatformId.safeParse(record.platform);
    if (record.state === "linked" && ad.success) of(ad.data);
  }
  const byPlatformId = new Map<string, string>();
  const made = await p.store.list(client, "platform-campaign");
  for (const { record } of made.ok ? made.records : []) {
    byPlatformId.set(
      `${record.platform}/${record.platformCampaignIdData}`, record.id);
    const set = of(record.platform);
    const account = await accountOf(p, client, record.spec);
    if (account) set.add(account);
  }
  return {
    accounts: new Map([...found].map(([k, v]) =>
      [k, v.size ? [...v] : [undefined]])),
    ours: (platform, campaign) =>
      byPlatformId.get(`${platform}/${campaign}`),
  };
}
