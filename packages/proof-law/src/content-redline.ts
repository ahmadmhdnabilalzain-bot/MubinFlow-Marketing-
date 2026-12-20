import type { Lang, T } from "./i18n";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/proof-law-content-redline.json";
const arIn = marketingArabicIn("proof-law-content-redline", arGroup);

/** A clause in two states: the draft, with cuts, and the plain text. */
export type Part = string | { cut: string };

export const REDLINE = {
  eyebrow: { en: "Say it once", ar: arIn("k001", "Say it once") } as T,
  title: { en: "The same clause, edited.",
    ar: arIn("k002", "The same clause, edited.") } as T,
  draftLabel: { en: "Draft as received", ar:
    arIn("k003", "Draft as received") } as T,
  plainLabel: { en: "As we would write it", ar:
    arIn("k004", "As we would write it") } as T,
  note: {
    en: "An invented clause, shown to illustrate the method.",
    ar: arIn("k005", "An invented clause, shown to illustrate the method."),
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
      arIn("k006", "The Supplier shall, "),
      { cut: arIn("k007", "subject to the foregoing and ") },
      { cut:
        arIn("k008",
          "without prejudice to any other right or remedy available to "
          + "the Buyer, ") },
      arIn("k009", "for delivery of the goods on the delivery date "),
      { cut: arIn("k010", "or within a margin of that date") },
      ".",
    ],
  } as Record<Lang, Part[]>,
  plain: {
    en: "The supplier delivers the goods on the delivery date.",
    ar: arIn("k011", "The supplier delivers the goods on the delivery date."),
  } as T,
};
