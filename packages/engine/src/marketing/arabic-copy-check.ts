import { z } from "zod";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingCarriesArabic } from "./arabic-normalise";
import { marketingArabicDirection } from "./arabic-copy-direction";
import { marketingArabicNumerals } from "./arabic-copy-numerals";
import { marketingArabicPunctuation } from "./arabic-copy-punct";
import {
  marketingArabicClaims, marketingArabicTermSpelling,
} from "./arabic-copy-terms";
import type { MarketingCopyFault } from "./arabic-copy-fault";

/** Why a copy check was refused. */
export const MARKETING_ARABIC_COPY_CODES = ["invalid-input"] as const;
export type MarketingArabicCopyCode =
  (typeof MARKETING_ARABIC_COPY_CODES)[number];

const CopyInput = z.strictObject({
  // bound: guard: one text checked in memory
  text: z.string().max(100_000),
  /** The digits the brief asks for; the first number sets them if
   * the brief says nothing. */
  numerals: z.enum(["arabic-indic", "western", "any-consistent"])
    .optional(),
  /** Brand and product terms, spelled as the brand sheet holds them. */
  // bound: guard: compared word by word
  terms: z.array(z.string().min(1).max(300)).max(500).optional(),
});

export type MarketingArabicCopyResult = {
  carriesArabic: boolean;
  /** No fault. Advice does not stop a piece. */
  clean: boolean;
  faults: MarketingCopyFault[];
};

/** Checks written Arabic copy for what a reader sees go wrong: digits
 * not kept to one kind, direction, punctuation not in Arabic form, a
 * term spelled off the list, and absolute claims. Every fault has its
 * place; "clean" means within the rules held, no more. Text with no
 * Arabic in it is returned clean. */
export function marketingCheckArabicCopy(input: unknown):
{ ok: true; result: MarketingArabicCopyResult }
| MarketingRefusal<MarketingArabicCopyCode> {
  const p = CopyInput.safeParse(input);
  if (!p.success) {
    return marketingRefuse("invalid-input", "the input is a text of at "
      + "most 100,000 characters, with optional numerals and terms");
  }
  const { text } = p.data;
  const carriesArabic = marketingCarriesArabic(text);
  if (!carriesArabic) {
    return { ok: true, result: { carriesArabic, clean: true,
      faults: [] } };
  }
  const faults = [
    ...marketingArabicNumerals(text, p.data.numerals),
    ...marketingArabicDirection(text),
    ...marketingArabicPunctuation(text),
    ...marketingArabicTermSpelling(text, p.data.terms ?? []),
    ...marketingArabicClaims(text),
  ].sort((a, b) => a.start - b.start || a.end - b.end);
  return { ok: true, result: { carriesArabic,
    clean: faults.every((f) => f.level === "advice"), faults } };
}
