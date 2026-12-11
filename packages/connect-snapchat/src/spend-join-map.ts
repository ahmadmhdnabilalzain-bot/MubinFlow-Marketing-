// Joins the connector's `readSpend` to the ad-spend reader: the
// reader's rows (one per campaign and day, money in major units) become
// the port's spend entries, `reported` as a decimal string. A row whose
// figure cannot be written as one is refused in words, never dropped.
import type { AdSpendRow } from "@payroll/contract";

export type SpendEntry = { platform: "snapchat-ads"; campaign: string;
  day: string; reported: { value: string; currency: string } };

/** Major units as a plain decimal: at most 6 places, no exponent. */
export function decimalOf(n: number): string | undefined {
  if (!Number.isFinite(n) || n < 0) return undefined;
  const s = n.toFixed(6).replace(/\.?0+$/, "");
  return /^\d{1,12}(\.\d{1,6})?$/.test(s) ? s : undefined;
}

/** The entries of some rows, or the first row that cannot be one. */
export function entriesOf(rows: AdSpendRow[]):
  { ok: true; spend: SpendEntry[] } | { ok: false; why: string } {
  const spend: SpendEntry[] = [];
  for (const r of rows) {
    const value = decimalOf(r.spend);
    if (value === undefined) return { ok: false, why: `the spend of `
      + `campaign ${r.campaignId} on ${r.date} is not a figure` };
    spend.push({ platform: "snapchat-ads", campaign: r.campaignId,
      day: r.date, reported: { value, currency: r.currency } });
  }
  return { ok: true, spend };
}
