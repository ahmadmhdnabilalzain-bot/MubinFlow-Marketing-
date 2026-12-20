// The plain points every set of terms carries before a client pays
// (LEDGER 4no, 4ea): short sentences, no claim of legal compliance.
// The English and the Arabic (Modern Standard) are here, a sentence at
// a time; the web app's messages repeat them, and a test holds the two
// together. The Arabic is shown only once its review record passes
// (4me). A text that lacks any point, in either language, is refused.

import { marketingArabicOr } from "@payroll/contract";
export type MarketingTermsPoint = {
  id: string; en: readonly string[]; ar: readonly string[];
  /** Phrases the English must hold, case and spacing aside. */
  enMarkers: readonly string[];
  /** Phrases the Arabic must hold, marks and tatweel aside. */
  arMarkers: readonly string[];
};

export const MARKETING_TERMS_POINTS: readonly MarketingTermsPoint[] = [
  { id: "chat",
    en: ["We do the work you selected and asked for in the order chat."],
    ar: [
      marketingArabicOr("signup-terms-plain.k001",
        "We do the work you selected and asked for in the order chat.")],
    enMarkers: ["do the work you selected", "order chat"],
    arMarkers: ["ينفذ العمل", "اخترت", "طلبت"] },
  { id: "record",
    en: ["The chat is kept as the record of what you selected.",
      "It cannot be changed after you pay.",
      "We check our delivery against it."],
    ar: [
      marketingArabicOr("signup-terms-plain.k002",
        "The chat is kept as the record of what you selected."),
      marketingArabicOr("signup-terms-plain.k003",
        "It cannot be changed after you pay."),
      marketingArabicOr("signup-terms-plain.k004",
        "We check our delivery against it.")],
    enMarkers: ["record of what you selected", "cannot be changed"],
    arMarkers: ["تحفظ", "بعد الدفع"] },
  { id: "revision",
    en: ["The price includes one minor revision.",
      "Your feedback must be clear: name the points to change."],
    ar: [
      marketingArabicOr("signup-terms-plain.k005",
        "The price includes one minor revision."),
      marketingArabicOr("signup-terms-plain.k006",
        "Your feedback must be clear: name the points to change.")],
    enMarkers: ["one minor revision", "clear"],
    arMarkers: ["مراجعة واحدة", "واضحة"] },
  { id: "change",
    en: ["Anything more is a paid change order.",
      "You pay for it before the work starts."],
    ar: [
      marketingArabicOr("signup-terms-plain.k007",
        "Anything more is a paid change order."),
      marketingArabicOr("signup-terms-plain.k008",
        "You pay for it before the work starts.")],
    enMarkers: ["paid change order"],
    arMarkers: ["أمر تغيير", "مدفوع"] },
  { id: "money",
    en: ["Payments are not refunded.", "We give no credits."],
    ar: [
      marketingArabicOr("signup-terms-plain.k009",
        "Payments are not refunded."),
            marketingArabicOr("signup-terms-plain.k010",
              "We give no credits.")],
    enMarkers: ["not refunded", "no credits"],
    arMarkers: ["لا ترد", "رصدة"] },
  { id: "law",
    en: ["Where a law gives you a right, the law applies."],
    ar: [
      marketingArabicOr("signup-terms-plain.k011",
        "Where a law gives you a right, the law applies.")],
    enMarkers: ["where a law gives you a right", "the law applies"],
    arMarkers: ["القانون", "يسري"] },
];

const MARKS = /[\u0640\u064B-\u065F\u0670]/g;
const squash = (s: string) => s.toLowerCase().replace(/\s+/g, " ");
const bare = (s: string) => s.replace(MARKS, "").replace(/\s+/g, " ");

/** The ids of the plain points the text lacks; empty when it has all. */
export function marketingTermsPlainProblems(text: string,
  lang: "en" | "ar"): string[] {
  const t = lang === "en" ? squash(text) : bare(text);
  return MARKETING_TERMS_POINTS.filter((p) => !(lang === "en"
    ? p.enMarkers.map(squash) : p.arMarkers).every((m) => t.includes(m)))
    .map((p) => p.id);
}

const lines = (lang: "en" | "ar") => MARKETING_TERMS_POINTS
  .flatMap((p) => p[lang]);
/** The plain points, a sentence to a line, as the terms carry them. */
export const MARKETING_TERMS_PLAIN_EN = lines("en").join("\n");
export const MARKETING_TERMS_PLAIN_AR = lines("ar").join("\n");
