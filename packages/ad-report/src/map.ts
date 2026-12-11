// Mappers from what each connector returns to `DailySpend`. A figure
// a connector did not give stays `null`.
import type { AdSpendRow } from "@payroll/contract";
import { accept, emptyMapped, type Mapped, type Network } from "./schema";

const NET: Record<string, Network> = { "meta-ads": "meta",
  "tiktok-ads": "tiktok", "snapchat-ads": "snapchat",
  "linkedin-ads": "linkedin", "google-ads": "google" };

/** A plain decimal text ("12.5") as a number, else undefined. */
const dec = (v: unknown): number | undefined =>
  typeof v === "string" && /^\d{1,12}(\.\d{1,6})?$/.test(v)
    ? Number(v) : undefined;
/** A non-negative whole count from a number or digit text. */
const cnt = (v: unknown): number | null => {
  const n = typeof v === "string" && /^\d+$/.test(v) ? Number(v) : v;
  return typeof n === "number" && Number.isInteger(n) && n >= 0
    ? n : null;
};
const asText = (v: unknown) => typeof v === "string" ? v : "";

/** TikTok, Snapchat and LinkedIn give the contract's `AdSpendRow`. */
export function fromContractRows(rows: AdSpendRow[]): Mapped {
  const out = emptyMapped();
  for (const r of rows) {
    accept({ date: r.date, network: NET[`${r.platform}-ads`],
      campaignId: r.campaignId, campaignName: r.campaignName || null,
      spend: r.spend, currency: r.currency, impressions: r.impressions,
      clicks: r.clicks, conversions: r.conversions,
      conversionValue: null },
    `${r.platform} campaign ${r.campaignId} on ${r.date}`, out);
  }
  return out;
}

type MetaEntry = { platform?: string; campaign?: string;
  platformCampaign?: string; day?: string;
  reported?: { value?: string; currency?: string } };

/** Meta's `readSpend`: `spend` and `unmapped` carry only money. */
export function fromMetaSpend(a: { spend?: MetaEntry[];
  unmapped?: MetaEntry[] }): Mapped {
  const out = emptyMapped();
  for (const e of [...(a.spend ?? []), ...(a.unmapped ?? [])]) {
    const id = e.campaign ?? e.platformCampaign;
    accept({ date: e.day, network: "meta", campaignId: id,
      campaignName: null, spend: dec(e.reported?.value),
      currency: e.reported?.currency, impressions: null, clicks: null,
      conversions: null, conversionValue: null },
    `meta campaign ${id} on ${e.day}`, out);
  }
  return out;
}

type MetaFigures = { day?: unknown; campaign?: unknown; spend?: unknown;
  impressions?: unknown; clicks?: unknown; currency?: unknown };

/** Meta's `readResults` campaign rows (`figures`): impressions and
 * clicks as text, "not given" where Meta left one out. The result
 * count is passed on as data by that read, so it is not a conversion
 * count here. The currency is the account's, passed by the caller. */
export function fromMetaResults(rows: MetaFigures[],
  currency: string): Mapped {
  const out = emptyMapped();
  for (const x of rows) {
    accept({ date: asText(x.day), network: "meta",
      campaignId: asText(x.campaign), campaignName: null,
      spend: dec(x.spend), currency, impressions: cnt(x.impressions),
      clicks: cnt(x.clicks), conversions: null, conversionValue: null },
    `meta campaign ${asText(x.campaign)} on ${asText(x.day)}`, out);
  }
  return out;
}

type GoogleDay = { date?: string; campaignId?: string;
  campaignName?: string; currency?: string; cost?: number;
  impressions?: number; clicks?: number; conversions?: number;
  conversionValue?: number };

/** Google's `daily` items. Google leaves a zero out, so the reader
 * already gives 0 for a missing figure; a row with no currency is
 * refused rather than guessed. */
export function fromGoogleDaily(items: GoogleDay[]): Mapped {
  const out = emptyMapped();
  for (const r of items) {
    accept({ date: r.date, network: "google", campaignId: r.campaignId,
      campaignName: r.campaignName || null, spend: r.cost,
      currency: r.currency, impressions: cnt(r.impressions),
      clicks: cnt(r.clicks), conversions: cntRound(r.conversions),
      conversionValue: r.conversionValue ?? null },
    `google campaign ${r.campaignId} on ${r.date}`, out);
  }
  return out;
}

/** Google counts conversions as fractions; round to whole ones. */
const cntRound = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) && v >= 0
    ? Math.round(v) : null;
