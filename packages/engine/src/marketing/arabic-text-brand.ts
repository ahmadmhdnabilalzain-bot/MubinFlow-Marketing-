// Written Arabic text check (CB26). Brand sheet shape. Rules for the
// bidi scan follow the Unicode Bidirectional Algorithm, UAX #9
// (unicode.org/reports/tr9), controls U+202A-202E and U+2066-2069, as
// read on 2026-12-10. No other source is needed: the rest is the
// pack's own speech checks (arabic-terms, arabic-compare) applied to
// written copy.
import { z } from "zod";

/** The kinds of number a piece holds, each of which a brand may set
 * in its own digits. */
export const MARKETING_TEXT_NUMBER_KINDS =
  ["price", "date", "phone", "percent", "general"] as const;
export type MarketingTextNumberKind =
  (typeof MARKETING_TEXT_NUMBER_KINDS)[number];

const Digits = z.enum(["arabic-indic", "western"]);
export type MarketingTextDigits = z.infer<typeof Digits>;

/** What the brand sheet says about written Arabic. `numerals.default`
 * covers every kind not named; Persian digits are never right. */
export const MarketingTextBrandSheet = z.strictObject({
  numerals: z.strictObject({
    default: Digits,
    price: Digits.optional(),
    date: Digits.optional(),
    phone: Digits.optional(),
    percent: Digits.optional(),
  }),
  /** Brand and product terms as the sheet spells them. */
  // bound: guard: compared word by word
  terms: z.array(z.string().min(1).max(300)).max(500).default([]),
  /** Words that must not differ between approved text and final
   * copy, added to the pack's held list. */
  // bound: guard: compared word by word
  neverDiffer: z.array(z.string().min(1).max(100)).max(200).default([]),
});
export type MarketingTextBrand = z.infer<typeof MarketingTextBrandSheet>;

/** The digits the sheet asks for, for one kind of number. */
export function marketingTextDigitsFor(brand: MarketingTextBrand,
  kind: MarketingTextNumberKind): MarketingTextDigits {
  return kind === "general" ? brand.numerals.default
    : brand.numerals[kind] ?? brand.numerals.default;
}
