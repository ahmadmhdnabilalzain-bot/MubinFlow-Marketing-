// `readSpend` of the LinkedIn connector, joined to the ad-spend reader:
// the connector names the ad account in the input (`account`), the
// reader does the reading, and the rows come back as spend entries.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode,
} from "@payroll/marketing/marketing";
import { entriesOf, type SpendEntry } from "./spend-join-map";
import type { AdSpendInput, createLinkedInAdSpend } from "./ads-read";

type Ans = Promise<MarketingAnswer<{ spend: SpendEntry[];
  notRead: { what: string; why: string }[] },
  MarketingConnectorCode>>;
type Asked = { platform?: string; from?: string; to?: string;
  account?: string };

export function linkedinReadSpend(
  reader: ReturnType<typeof createLinkedInAdSpend>) {
  return async (client: string, input: unknown): Ans => {
    const i = (input ?? {}) as Asked;
    if (i.platform !== "linkedin") return marketingRefuse("invalid-input",
      "platform");
    const r = await reader.readAdSpend(client, { account: i.account,
      from: i.from, to: i.to } as AdSpendInput);
    if (!r.ok) return r;
    const e = entriesOf(r.read.rows);
    // What the reader could not read goes with the figures.
    return e.ok ? marketingOk({ spend: e.spend,
      notRead: r.read.notRead })
      : marketingRefuse("platform-error", e.why);
  };
}
