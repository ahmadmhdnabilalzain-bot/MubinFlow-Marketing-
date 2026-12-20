import type { MarketingLang } from "../../theme";

/** A number with its thousands separator: 20,000 in English. In Arabic
 * the digits stay Western (0-9), the form UAE business pages use, with
 * the Arabic grouping mark; `arab` asks for Arabic-Indic digits. */
export function formatNumber(n: number, lang: MarketingLang,
  arab = false): string {
  const tag = lang === "ar"
    ? `ar-AE-u-nu-${arab ? "arab" : "latn"}` : "en-AE";
  return new Intl.NumberFormat(tag).format(n);
}
