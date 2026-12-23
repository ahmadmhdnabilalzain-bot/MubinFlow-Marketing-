// `readSpend` for Google Ads, over the read-only reader: the ad account
// is named by the caller, and each day's rows come back as spend
// entries under Google's own campaign ids.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode,
} from "@payroll/marketing/marketing";
import type { MarketingNotRead as NotRead } from "@payroll/contract";
import type { adsRead } from "./gads-read";

type Entry = { platform: "google-ads"; campaign: string; day: string;
  reported: { value: string; currency: string } };
type Ans = Promise<MarketingAnswer<{ spend: Entry[]; notRead: NotRead[] },
  MarketingConnectorCode>>;
type Asked = { platform?: string; from?: string; to?: string;
  account?: string };

/** Whole millionths as a plain decimal, in whole numbers. */
const decimal = (micros: number) => {
  const n = BigInt(Math.round(micros));
  return `${n / 1_000_000n}.${String(n % 1_000_000n).padStart(6, "0")}`;
};

export function googleReadSpend(reader: Pick<ReturnType<typeof adsRead>,
  "daily">) {
  return async (client: string, input: unknown): Ans => {
    const i = (input ?? {}) as Asked;
    if (i.platform !== "google-ads") return marketingRefuse(
      "invalid-input", "platform");
    const r = await reader.daily(client, { customer: String(i.account),
      startDate: String(i.from), endDate: String(i.to), pages: 10 });
    if (!r.ok) return r;
    const notRead: NotRead[] = [...r.notRead];
    const spend: Entry[] = [];
    for (const d of r.items) {
      if (d.date && d.campaignId && /^[A-Z]{3}$/.test(d.currency)
        && d.costMicros >= 0) {
        spend.push({ platform: "google-ads", campaign: d.campaignId,
          day: d.date, reported: { value: decimal(d.costMicros),
            currency: d.currency } });
      } else notRead.push({ what: "a row of spend",
        why: "Google gave it no day, campaign, currency or sum" });
    }
    return marketingOk({ spend, notRead });
  };
}
