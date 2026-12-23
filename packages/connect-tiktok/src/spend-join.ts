// `readSpend` of the TikTok connector, joined to the ad-spend reader.
// TikTok's ad reporting is a separate grant from the content API: a
// link that names its scopes and holds none for ad reporting is
// refused in words before any call (a bare token names none, and is
// let through to TikTok's own answer, as the reads do).
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode,
} from "@payroll/marketing/marketing";
import type { TtCtx } from "./ctx";
import { openAds } from "./ads-link";
import { entriesOf, type SpendEntry } from "./spend-join-map";
import type { AdSpendInput, createTikTokAdSpend } from "./ads-read";

// Source: TikTok API for Business, "Permission scope" appendix
// (business-api.tiktok.com/portal/docs/permission-scope/v1.3), read
// 2026-12-11. The docs name no string such as "ad.report": scopes are
// numeric IDs. Reporting is first-level ID 4, and a first-level grant
// covers every endpoint under it. /report/integrated/get/ is listed
// under second-level ID 44 (Consolidated Report), child of 4.
/** Scope IDs that say a link holds ad reporting: 4, or 44. */
export const ADS_GRANTS: readonly string[] = ["4", "44"];
/** First-level Reporting, the grant the docs list first. */
export const ADS_GRANT = ADS_GRANTS[0];
export const NO_ADS = "this link does not include ad reporting; "
  + "reconnect with ad access";

type Ans = Promise<MarketingAnswer<{ spend: SpendEntry[];
  notRead: { what: string; why: string }[] },
  MarketingConnectorCode>>;
type Asked = { platform?: string; from?: string; to?: string;
  advertiserId?: string; account?: string };

export function tiktokReadSpend(ctx: TtCtx,
  reader: ReturnType<typeof createTikTokAdSpend>) {
  return async (client: string, input: unknown): Ans => {
    const i = (input ?? {}) as Asked;
    if (i.platform !== "tiktok-ads" && i.platform !== "tiktok") {
      return marketingRefuse("invalid-input", "platform");
    }
    const o = await openAds(ctx, client);
    if (!o.ok) return o;
    const held = o.session.scopes;
    if (held && !ADS_GRANTS.some((g) => held.includes(g))) {
      return marketingRefuse("not-permitted", NO_ADS);
    }
    const r = await reader.readAdSpend(client, { from: i.from,
      to: i.to, advertiserId: i.advertiserId ?? i.account
        ?? o.session.advertisers?.[0] } as
      AdSpendInput);
    if (!r.ok) return r;
    const e = entriesOf(r.read.rows);
    // What the reader could not read goes with the figures.
    return e.ok ? marketingOk({ spend: e.spend,
      notRead: r.read.notRead })
      : marketingRefuse("platform-error", e.why);
  };
}
