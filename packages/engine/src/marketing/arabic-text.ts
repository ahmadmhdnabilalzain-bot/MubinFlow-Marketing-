import { z } from "zod";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingCarriesArabic } from "./arabic-normalise";
import {
  marketingArabicClaims, marketingArabicTermSpelling,
} from "./arabic-copy-terms";
import type { MarketingCopyFault } from "./arabic-copy-fault";
import { MarketingTextBrandSheet } from "./arabic-text-brand";
import { marketingTextNumerals } from "./arabic-text-numerals";
import { marketingTextBidiScan } from "./arabic-text-bidi";
import { marketingTextAgainstApproved } from "./arabic-text-terms";

/** Why a written-text check was refused. */
export const MARKETING_ARABIC_TEXT_CODES = ["invalid-input"] as const;
export type MarketingArabicTextCode =
  (typeof MARKETING_ARABIC_TEXT_CODES)[number];

const TextInput = z.strictObject({
  // bound: guard: one text checked in memory
  text: z.string().max(100_000),
  brand: MarketingTextBrandSheet,
  /** The signed-off text, when the copy has been edited since. */
  // bound: guard: one text checked in memory
  approved: z.string().max(100_000).optional(),
});

export type MarketingArabicTextResult = {
  carriesArabic: boolean;
  /** No fault; advice does not stop a piece. Within the rules held,
   * no more. */
  clean: boolean;
  faults: MarketingCopyFault[];
  /** Per rule, how many faults and how many advice. */
  counts: Record<string, number>;
};

/** Checks written Arabic copy against the brand sheet: digits for each
 * kind of number, protected terms and figures against the approved
 * text, term spelling, absolute claims and mixed-direction hazards.
 * Every fault has its place. Text with no Arabic is returned clean. */
export function marketingCheckArabicText(input: unknown):
{ ok: true; result: MarketingArabicTextResult }
| MarketingRefusal<MarketingArabicTextCode> {
  const p = TextInput.safeParse(input);
  if (!p.success) {
    return marketingRefuse("invalid-input", "the input is a text of at "
      + "most 100,000 characters with a brand sheet of numerals, terms "
      + "and held words, and optionally the approved text");
  }
  const { text, brand, approved } = p.data;
  const carriesArabic = marketingCarriesArabic(text);
  if (!carriesArabic) {
    return { ok: true, result: { carriesArabic, clean: true, faults: [],
      counts: {} } };
  }
  const faults = [
    ...marketingTextNumerals(text, brand),
    ...marketingTextBidiScan(text),
    ...marketingArabicTermSpelling(text, brand.terms),
    ...marketingArabicClaims(text),
    ...(approved === undefined ? [] : marketingTextAgainstApproved(
      text, approved, brand.terms, brand.neverDiffer)),
  ].sort((a, b) => a.start - b.start || a.end - b.end);
  const counts: Record<string, number> = {};
  for (const f of faults) counts[f.rule] = (counts[f.rule] ?? 0) + 1;
  return { ok: true, result: { carriesArabic,
    clean: faults.every((f) => f.level === "advice"), faults, counts } };
}

export * from "./arabic-text-brand";
export * from "./arabic-text-numerals";
export * from "./arabic-text-bidi";
export * from "./arabic-text-terms";
