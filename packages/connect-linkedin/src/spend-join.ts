// `readSpend` of the LinkedIn connector, joined to the ad-spend reader:
// the connector names the ad account in the input (`account`), the
// reader does the reading, and the rows come back as spend entries.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode,
} from "@payroll/marketing/marketing";
import type { AdSpendRow } from "@payroll/contract";
import { entriesOf, type SpendEntry } from "./spend-join-map";
import type { AdSpendInput, createLinkedInAdSpend } from "./ads-read";

type Ans = Promise<MarketingAnswer<{ spend: SpendEntry[];
  notRead: { what: string; why: string }[] },
  MarketingConnectorCode>>;
type Asked = { platform?: string; from?: string; to?: string;
  account?: string };

/** What we record for a LinkedIn campaign is its campaign group, so
 * the rows of one group and day are summed under the group's id. */
function byGroup(rows: AdSpendRow[], groups: Map<string, string>) {
  const out = new Map<string, AdSpendRow>();
  for (const r of rows) {
    const id = groups.get(r.campaignId) ?? r.campaignId;
    const k = `${id}/${r.date}`;
    out.set(k, { ...r, campaignId: id,
      spend: r.spend + (out.get(k)?.spend ?? 0) });
  }
  return [...out.values()];
}

export function linkedinReadSpend(
  reader: ReturnType<typeof createLinkedInAdSpend>) {
  return async (client: string, input: unknown): Ans => {
    const i = (input ?? {}) as Asked;
    if (i.platform !== "linkedin-ads" && i.platform !== "linkedin") {
      return marketingRefuse("invalid-input", "platform");
    }
    const r = await reader.readAdSpend(client, { account: i.account,
      from: i.from, to: i.to } as AdSpendInput);
    if (!r.ok) return r;
    const e = entriesOf(byGroup(r.read.rows, r.groups));
    // What the reader could not read goes with the figures.
    return e.ok ? marketingOk({ spend: e.spend,
      notRead: r.read.notRead })
      : marketingRefuse("platform-error", e.why);
  };
}
