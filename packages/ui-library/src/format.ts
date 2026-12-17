import type { MarketingLang } from "./theme";

/** A whole-number price in the page's language. Western digits. */
export function marketingMoney(n: number, lang: MarketingLang,
  currency = "AED"): string {
  const locale = lang === "ar" ? "ar-AE-u-nu-latn" : "en-AE";
  return new Intl.NumberFormat(locale, { style: "currency", currency,
    maximumFractionDigits: 0 }).format(n);
}

/** A plain number in the page's language. Western digits. */
export function marketingNumber(n: number, lang: MarketingLang): string {
  return new Intl.NumberFormat(lang === "ar" ? "ar-AE-u-nu-latn"
    : "en-AE").format(n);
}
