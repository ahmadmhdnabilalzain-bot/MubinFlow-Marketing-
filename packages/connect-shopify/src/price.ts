// Price display for the UAE. The Storefront API gives a decimal string
// and a currency; Shopify shows tax-included prices when the store is
// set so (help.shopify.com, "Tax included" prices, read 2026-12-11) and
// the VAT in them is 5 per cent (500 basis points, the rate the
// web-developer pack carries). This module only splits and formats:
// the words around a price ("VAT included", in either language) come
// from the site's own copy, which goes through the Arabic check.
export type Money = { amount: string; currency: string };

export type Shown = {
  /** The gross price, formatted for the locale. */
  price: string;
  /** The VAT inside it, formatted; present when the price includes it. */
  vat?: string; net?: string; vatMinor?: number; grossMinor: number;
};

const localeOf = (l: "en" | "ar") => (l === "ar" ? "ar-AE" : "en-AE");

/** Decimal text to minor units without float error. */
export function minorOf(amount: string, digits: number): number | null {
  const m = /^(\d{1,12})(?:\.(\d+))?$/.exec(amount.trim());
  if (!m) return null;
  const frac = (m[2] ?? "").padEnd(digits, "0");
  const keep = frac.slice(0, digits), rest = frac.slice(digits);
  const up = rest && Number(rest[0]) >= 5 ? 1 : 0;
  return Number(m[1]) * 10 ** digits + Number(keep || 0) + up;
}

/** `inclusive`: the price holds VAT at `vatBp` basis points; its share
 * is gross x bp / (10000 + bp), rounded half up in minor units. */
export function showPrice(m: Money, o: { locale: "en" | "ar";
  inclusive?: boolean; vatBp?: number }): Shown | null {
  const fmt = new Intl.NumberFormat(localeOf(o.locale), { style:
    "currency", currency: m.currency });
  const digits = fmt.resolvedOptions().maximumFractionDigits ?? 2;
  const gross = minorOf(m.amount, digits);
  if (gross === null) return null;
  const f = (minor: number) => fmt.format(minor / 10 ** digits);
  const out: Shown = { price: f(gross), grossMinor: gross };
  if (o.inclusive && o.vatBp !== undefined && o.vatBp >= 0) {
    const vat = Math.floor((gross * o.vatBp * 2 + (10_000 + o.vatBp))
      / (2 * (10_000 + o.vatBp)));
    return { ...out, vat: f(vat), net: f(gross - vat), vatMinor: vat };
  }
  return out;
}
