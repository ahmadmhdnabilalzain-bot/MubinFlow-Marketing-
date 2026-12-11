import type { Lang, T } from "./i18n";

/** A clause in two states: the draft, with cuts, and the plain text. */
export type Part = string | { cut: string };

export const REDLINE = {
  eyebrow: { en: "Say it once", ar: "قلها مرة واحدة" } as T,
  title: { en: "The same clause, edited.",
    ar: "البند نفسه، بعد التحرير." } as T,
  draftLabel: { en: "Draft as received", ar: "المسودة كما وردت" } as T,
  plainLabel: { en: "As we would write it", ar: "كما كنا سنكتبه" } as T,
  note: {
    en: "An invented clause, shown to illustrate the method.",
    ar: "بند افتراضي يُعرض لتوضيح الأسلوب.",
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
      "يلتزم المورّد، ",
      { cut: "مع مراعاة ما تقدّم ودون الإخلال بأي حق أو تعويض آخر " +
        "يكون متاحاً للمشتري، " },
      { cut: "ببذل العناية المعقولة " },
      "لتسليم البضاعة في تاريخ التسليم ",
      { cut: "أو في حدود ذلك التاريخ" },
      ".",
    ],
  } as Record<Lang, Part[]>,
  plain: {
    en: "The supplier delivers the goods on the delivery date.",
    ar: "يسلّم المورّد البضاعة في تاريخ التسليم.",
  } as T,
};
