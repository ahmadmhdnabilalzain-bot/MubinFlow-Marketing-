// The one place that reads what language an order's client chose
// (LEDGER 5bf) and refuses a piece that does not follow it. Nothing
// here assumes, adds or drops a language: no answer is an error.

import { z } from "zod";

export type MarketingLang = "en" | "ar";

const NAME = { en: "English", ar: "Arabic" } as const;
const ARABIC = /[\u0600-\u06FF]/;

/** The ads form's answer as languages, English first when chosen. */
export function marketingAdLanguages(answer: readonly string[]):
MarketingLang[] {
  const out: MarketingLang[] = [];
  if (answer.includes("english")) out.push("en");
  if (answer.some((l) => l !== "english")) out.push("ar");
  if (!out.length) throw new Error("the client has not said which "
    + "language the order is in");
  return out;
}

/** Why a piece's two texts do not follow the answer, or null. A text
 * not chosen is empty. */
export function marketingLanguageFault(
  text: { en: string; ar: string },
  chosen: readonly MarketingLang[]): string | null {
  for (const l of ["en", "ar"] as const) {
    const has = text[l].trim().length > 0;
    if (chosen.includes(l) && !has) return `the ${NAME[l]} is missing`;
    if (!chosen.includes(l) && has) {
      return `the client did not choose ${NAME[l]}`;
    }
  }
  if (ARABIC.test(text.en)) return "the English holds Arabic";
  if (text.ar && !ARABIC.test(text.ar)) return "the Arabic holds no Arabic";
  return null;
}

/** A language the client chose: its two-letter code (4rk, 5bf). */
export const MarketingLangCode = z.string().regex(/^[a-z]{2}$/);

/** A piece's stored language: a code, codes joined by "+", or "both"
 * (English and Arabic, the form older orders stored). */
export const MarketingLanguageChoice = z.string()
  .regex(/^(both|[a-z]{2}(\+[a-z]{2})*)$/);

export const marketingLanguageCodes = (choice: string): string[] =>
  choice === "both" ? ["en", "ar"] : choice.split("+");

/** The stored form of several codes, keeping "both" for en with ar. */
export function marketingLanguageChoiceOf(codes: Iterable<string>):
string {
  const all = [...new Set(codes)].sort();
  return all.join("+") === "ar+en" ? "both" : all.join("+");
}
