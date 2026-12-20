import type { Lang, T } from "./i18n";
import { marketingArabicOr } from "@payroll/contract";

/** A clause in two states: the draft, with cuts, and the plain text. */
export type Part = string | { cut: string };

export const REDLINE = {
  eyebrow: { en: "Say it once", ar:
    marketingArabicOr("proof-law-content-redline.k001", "Say it once") } as T,
  title: { en: "The same clause, edited.",
    ar:
      marketingArabicOr("proof-law-content-redline.k002",
        "The same clause, edited.") } as T,
  draftLabel: { en: "Draft as received", ar:
    marketingArabicOr("proof-law-content-redline.k003",
      "Draft as received") } as T,
  plainLabel: { en: "As we would write it", ar:
    marketingArabicOr("proof-law-content-redline.k004",
      "As we would write it") } as T,
  note: {
    en: "An invented clause, shown to illustrate the method.",
    ar:
      marketingArabicOr("proof-law-content-redline.k005",
        "An invented clause, shown to illustrate the method."),
  } as T,
  draft: {
    en: [
      "The Supplier shall, ",
      { cut: "subject to the foregoing and " },
      { cut: "without prejudice to any other right or remedy available " +
        "to the Buyer, " },
      { cut: "use reasonable endeavours to " },
      "deliver the Goods on ",
      { cut: "or about " },
      "the Delivery Date.",
    ],
    ar: [
      marketingArabicOr("proof-law-content-redline.k006",
        "The Supplier shall, "),
      { cut:
        marketingArabicOr("proof-law-content-redline.k007",
          "subject to the foregoing and ") },
      { cut:
        marketingArabicOr("proof-law-content-redline.k008",
          "without prejudice to any other right or remedy available to "
          + "the Buyer, ") },
      "لتسليم البضاعة في تاريخ التسليم ",
      { cut: "أو في حدود ذلك التاريخ" },
      ".",
    ],
  } as Record<Lang, Part[]>,
  plain: {
    en: "The supplier delivers the goods on the delivery date.",
    ar:
      marketingArabicOr("proof-law-content-redline.k009",
        "The supplier delivers the goods on the delivery date."),
  } as T,
};
