// The buyer's market: country and language, sent as the Storefront
// API's `@inContext` directive so prices, availability and translated
// fields come back for that visitor (shopify.dev/docs/api/storefront,
// "Directives", read 2026-12-11). The UAE sells in AED, so a UAE
// answer in any other currency is a store set-up fault, named at once.
import { marketingRefuse } from "@payroll/marketing/marketing";
import type { Json } from "./call";

export type Market = { country: string; language: string };
/** The UAE in English; Arabic is `AR`, asked for in so many words. */
export const UAE_EN: Market = { country: "AE", language: "EN" };
/** The currency a market must show; only the UAE is fixed here. */
const EXPECTED: Record<string, string> = { AE: "AED" };

const COUNTRY = /^[A-Z]{2}$/;
const LANGUAGE = /^[A-Z]{2}(_[A-Z]{2})?$/;

/** The market of an input, or a refusal that says what is wrong. */
export function marketOf(input: Json | null | undefined) {
  const m = input?.market ?? UAE_EN;
  if (typeof m.country !== "string" || !COUNTRY.test(m.country)
    || typeof m.language !== "string" || !LANGUAGE.test(m.language)) {
    return marketingRefuse("invalid-input", "market: { country: 'AE', "
      + "language: 'AR' } (upper case, ISO codes)");
  }
  return { ok: true as const, market: m as Market };
}

/** The head of every query: variables and the directive. */
export const IN_CONTEXT = "$country: CountryCode!, $language: LanguageCode!";
export const DIRECTIVE = "@inContext(country: $country, "
  + "language: $language)";
export const contextOf = (m: Market) => ({ country: m.country,
  language: m.language });

/** Walks an answer for prices and names the currencies seen. */
export function currenciesIn(v: unknown, out = new Set<string>()):
Set<string> {
  if (Array.isArray(v)) v.forEach((x) => currenciesIn(x, out));
  else if (v && typeof v === "object") {
    const o = v as Json;
    if (typeof o.currencyCode === "string" && "amount" in o) {
      out.add(o.currencyCode);
    }
    Object.values(o).forEach((x) => currenciesIn(x, out));
  }
  return out;
}

/** What to tell the operator when a market shows the wrong money. */
export function currencyWarnings(m: Market, answer: unknown): string[] {
  const want = EXPECTED[m.country];
  const bad = [...currenciesIn(answer)].filter((c) => want && c !== want);
  return bad.length ? [`The ${m.country} market shows ${bad.join(", ")} `
    + `instead of ${want}: in Shopify Markets give the market ${want} `
    + "(store pricing in AED, or set the market's currency)."] : [];
}
