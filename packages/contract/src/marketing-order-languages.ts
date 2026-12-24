// The one place that reads what language an order's client chose
// (LEDGER 5bf) and refuses a piece that does not follow it. Nothing
// here assumes, adds or drops a language: no answer is an error.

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
