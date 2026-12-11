// The words, once, for both languages. The house and every name are
// invented. The Arabic is layout text and has not been read by a native
// reader (LEDGER 4cx); it must not go to a client before that.
export interface Copy {
  lang: "en" | "ar"; dir: "ltr" | "rtl"; title: string;
  switchLabel: string; switchHref: string; brand: string;
  h1: string; lead: string; cta: string; ctaHref: string;
  storyTitle: string; story: string;
  notesTitle: string; notes: { tag: string; name: string; text: string }[];
  craftTitle: string; craft: { big: string; h: string; p: string }[];
  reserveTitle: string; reserve: string; reserveCta: string;
  foot: string; poster: string; skip: string;
}

export const EN: Copy = {
  lang: "en", dir: "ltr", title: "Maison Oudara: a house of slow scent",
  brand: "Maison Oudara", switchLabel: "العربية", switchHref: "/ar/",
  h1: "A scent that opens like a room at dusk",
  lead: "One perfume house, one flacon, poured by hand in small lots.",
  cta: "Book a private fitting", ctaHref: "#reserve",
  storyTitle: "Made slowly, on purpose",
  story: "We blend in the cold hours, when the air is still and the " +
    "nose is honest. Every lot rests for forty days before it is " +
    "poured, and no two lots are asked to smell the same.",
  notesTitle: "Three notes, one evening",
  notes: [
    { tag: "Top", name: "Bergamot and cardamom",
      text: "Bright and green. It lasts the length of a greeting." },
    { tag: "Heart", name: "Damask rose and saffron",
      text: "Warm and round. It stays through dinner." },
    { tag: "Base", name: "Aged oud and amber",
      text: "Dark and calm. It is still there at the door." },
  ],
  craftTitle: "Where it is made",
  craft: [
    { big: "40", h: "The cold room",
      p: "Small lots, rested forty days before pouring." },
    { big: "1", h: "The pouring bench",
      p: "Each flacon is filled and sealed by hand." },
  ],
  reserveTitle: "Come and smell it",
  reserve: "Private fittings last forty minutes. We pour, you decide.",
  reserveCta: "Reserve a fitting",
  foot: "Maison Oudara is an invented house made for a design test.",
  poster: "A glass flacon with its stopper rising and petals opening",
  skip: "Skip to content",
};

export const AR: Copy = {
  lang: "ar", dir: "rtl", title: "ميزون عودارا: دار للعطر البطيء",
  brand: "ميزون عودارا", switchLabel: "English", switchHref: "/",
  h1: "عطر ينفتح كغرفة عند الغروب",
  lead: "دار عطور واحدة، وقارورة واحدة، تُسكب باليد في دفعات صغيرة.",
  cta: "احجز تجربة خاصة", ctaHref: "#reserve",
  storyTitle: "نصنعه ببطء وعن قصد",
  story: "نمزج العطر في ساعات البرد حين يسكن الهواء وتصدق الأنف. " +
    "ترتاح كل دفعة أربعين يوما قبل سكبها، ولا نطلب من دفعتين أن " +
    "تتشابها.",
  notesTitle: "ثلاث نفحات في مساء واحد",
  notes: [
    { tag: "الافتتاح", name: "برغموت وهيل",
      text: "ساطع وأخضر. يبقى بقدر تحية." },
    { tag: "القلب", name: "ورد دمشقي وزعفران",
      text: "دافئ ومستدير. يبقى طوال العشاء." },
    { tag: "القاعدة", name: "عود معتق وعنبر",
      text: "داكن وهادئ. ما زال حاضرا عند الباب." },
  ],
  craftTitle: "أين يُصنع",
  craft: [
    { big: "٤٠", h: "الغرفة الباردة",
      p: "دفعات صغيرة ترتاح أربعين يوما قبل السكب." },
    { big: "١", h: "طاولة السكب",
      p: "تُملأ كل قارورة وتُختم باليد." },
  ],
  reserveTitle: "تعال وشمّه",
  reserve: "تستغرق التجربة الخاصة أربعين دقيقة. نسكب ونترك لك القرار.",
  reserveCta: "احجز تجربة",
  foot: "ميزون عودارا دار متخيلة صُنعت لاختبار تصميم.",
  poster: "قارورة زجاج يرتفع سدادها وتتفتح حولها بتلات",
  skip: "انتقل إلى المحتوى",
};
