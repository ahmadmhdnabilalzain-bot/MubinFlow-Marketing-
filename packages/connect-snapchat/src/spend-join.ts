// `readSpend` of the Snapchat connector, joined to the ad-spend reader:
// the connector names the ad account in the input (`account`), the
// reader does the reading, and the rows come back as spend entries.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode,
} from "@payroll/marketing/marketing";
import { entriesOf, type SpendEntry } from "./spend-join-map";
import type { AdSpendInput, createSnapchatAdSpend } from "./ads-read";

type Ans = Promise<MarketingAnswer<{ spend: SpendEntry[] },
  MarketingConnectorCode>>;
type Asked = { platform?: string; from?: string; to?: string;
  account?: string };

export function snapchatReadSpend(
  reader: ReturnType<typeof createSnapchatAdSpend>) {
  return async (client: string, input: unknown): Ans => {
    const i = (input ?? {}) as Asked;
    if (i.platform !== "snapchat-ads" && i.platform !== "snapchat") {
      return marketingRefuse("invalid-input", "platform");
    }
    const r = await reader.readAdSpend(client, { account: i.account,
      from: i.from, to: i.to } as AdSpendInput);
    if (!r.ok) return r;
    const e = entriesOf(r.read.rows);
    return e.ok ? marketingOk({ spend: e.spend })
      : marketingRefuse("platform-error", e.why);
  };
}
