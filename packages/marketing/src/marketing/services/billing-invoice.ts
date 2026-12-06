// An invoice's net, tax and gross, in whole fils.
import type { MarketingInvoice } from "@payroll/contract";
import type { MarketingOperatorSettings } from "@payroll/contract";
import {
  marketingFilsToMoney, marketingMoneyToFils,
} from "@payroll/engine/marketing";

const PERCENT = /^(\d{1,3})(?:\.(\d{1,4}))?$/;

// engine: missing. The engine has no invoice split; this is the least
// that is safe: whole fils with a half-up rounding, no float.
/** The amounts of an invoice for a gross sum; `null` if not money. */
export function marketingInvoiceAmounts(
  gross: string, tax: MarketingOperatorSettings["tax"],
): Pick<MarketingInvoice, "net" | "tax" | "gross"> | null {
  const g = marketingMoneyToFils(gross);
  if (g === null) return null;
  if (tax.status === "not-registered") return { net: gross, gross };
  const m = PERCENT.exec(tax.rate);
  if (!m) return null;
  const r4 = BigInt(m[1]!) * 10_000n + BigInt((m[2] ?? "").padEnd(4, "0"));
  const base = 1_000_000n;
  const nf = (BigInt(g) * 2n * base + (base + r4)) / (2n * (base + r4));
  const netMoney = marketingFilsToMoney(Number(nf));
  const taxMoney = marketingFilsToMoney(g - Number(nf));
  if (netMoney === null || taxMoney === null) return null;
  return { net: netMoney, gross,
    tax: { number: tax.number, rate: tax.rate, amount: taxMoney } };
}
