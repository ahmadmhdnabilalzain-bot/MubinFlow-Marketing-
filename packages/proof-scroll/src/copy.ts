// The words, once, for both languages. The house and every name are
// invented. The Arabic is layout text and has not been read by a native
// reader (LEDGER 4cx); it must not go to a client before that.
import { marketingArabicOr } from "@payroll/contract";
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
  lang: "ar", dir: "rtl", title:
    marketingArabicOr("proof-scroll-copy.k001",
      "Maison Oudara: a house of slow scent"),
  brand: marketingArabicOr("proof-scroll-copy.k002", "Maison Oudara"),
    switchLabel: "English", switchHref: "/",
  h1:
    marketingArabicOr("proof-scroll-copy.k003",
      "A scent that opens like a room at dusk"),
  lead:
    marketingArabicOr("proof-scroll-copy.k004",
      "One perfume house, one flacon, poured by hand in small lots."),
  cta: marketingArabicOr("proof-scroll-copy.k005", "Book a private fitting"),
    ctaHref: "#reserve",
  storyTitle:
    marketingArabicOr("proof-scroll-copy.k006", "Made slowly, on purpose"),
  story:
    marketingArabicOr("proof-scroll-copy.k007",
      "We blend in the cold hours, when the air is still and the nose is "
      + "honest. Every lot rests for forty days before it is poured, and "
      + "no two lots are asked to smell the same."),
  notesTitle:
    marketingArabicOr("proof-scroll-copy.k008", "Three notes, one evening"),
  notes: [
    { tag: marketingArabicOr("proof-scroll-copy.k009", "Top"), name:
      marketingArabicOr("proof-scroll-copy.k010", "Bergamot and cardamom"),
      text:
        marketingArabicOr("proof-scroll-copy.k011",
          "Bright and green. It lasts the length of a greeting.") },
    { tag: marketingArabicOr("proof-scroll-copy.k012", "Heart"), name:
      marketingArabicOr("proof-scroll-copy.k013", "Damask rose and saffron"),
      text:
        marketingArabicOr("proof-scroll-copy.k014",
          "Warm and round. It stays through dinner.") },
    { tag: marketingArabicOr("proof-scroll-copy.k015", "Base"), name:
      marketingArabicOr("proof-scroll-copy.k016", "Aged oud and amber"),
      text:
        marketingArabicOr("proof-scroll-copy.k017",
          "Dark and calm. It is still there at the door.") },
  ],
  craftTitle: marketingArabicOr("proof-scroll-copy.k018", "Where it is made"),
  craft: [
    { big: "٤٠", h:
      marketingArabicOr("proof-scroll-copy.k019", "The cold room"),
      p:
        marketingArabicOr("proof-scroll-copy.k020",
          "Small lots, rested forty days before pouring.") },
    { big: "١", h:
      marketingArabicOr("proof-scroll-copy.k021", "The pouring bench"),
      p:
        marketingArabicOr("proof-scroll-copy.k022",
          "Each flacon is filled and sealed by hand.") },
  ],
  reserveTitle:
    marketingArabicOr("proof-scroll-copy.k023", "Come and smell it"),
  reserve:
    marketingArabicOr("proof-scroll-copy.k024",
      "Private fittings last forty minutes. We pour, you decide."),
  reserveCta: marketingArabicOr("proof-scroll-copy.k025", "Reserve a fitting"),
  foot:
    marketingArabicOr("proof-scroll-copy.k026",
      "Maison Oudara is an invented house made for a design test."),
  poster:
    marketingArabicOr("proof-scroll-copy.k027",
      "A glass flacon with its stopper rising and petals opening"),
  skip: marketingArabicOr("proof-scroll-copy.k028", "Skip to content"),
};
