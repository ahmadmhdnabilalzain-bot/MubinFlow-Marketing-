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
import { openSession } from "./session";
import { entriesOf, type SpendEntry } from "./spend-join-map";
import type { AdSpendInput, createTikTokAdSpend } from "./ads-read";

/** The scope that says a link holds ad reporting. */
export const ADS_GRANT = "ad.report";
export const NO_ADS = "this link does not include ad reporting; "
  + "reconnect with ad access";

type Ans = Promise<MarketingAnswer<{ spend: SpendEntry[] },
  MarketingConnectorCode>>;
type Asked = { platform?: string; from?: string; to?: string;
  advertiserId?: string; account?: string };

export function tiktokReadSpend(ctx: TtCtx,
  reader: ReturnType<typeof createTikTokAdSpend>) {
  return async (client: string, input: unknown): Ans => {
    const i = (input ?? {}) as Asked;
    if (i.platform !== "tiktok") return marketingRefuse("invalid-input",
      "platform");
    const o = await openSession(ctx, client);
    if (!o.ok) return o;
    if (o.session.scopes && !o.session.scopes.includes(ADS_GRANT)) {
      return marketingRefuse("not-permitted", NO_ADS);
    }
    const r = await reader.readAdSpend(client, { from: i.from,
      to: i.to, advertiserId: i.advertiserId ?? i.account } as
      AdSpendInput);
    if (!r.ok) return r;
    const e = entriesOf(r.read.rows);
    return e.ok ? marketingOk({ spend: e.spend })
      : marketingRefuse("platform-error", e.why);
  };
}
