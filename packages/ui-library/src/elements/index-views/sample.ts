import type { IndexItem } from "./types";

/** A small hand-made list for tests and the page (no real client). */
export const SAMPLE_ITEMS: Record<"en" | "ar", IndexItem[]> = {
  en: [
    { id: "a", title: "Spice market identity", note: "Brand, Deira",
      href: "#a" },
    { id: "b", title: "Corniche cafe menu", note: "Print, Abu Dhabi",
      href: "#b" },
    { id: "c", title: "Majlis tea launch", note: "Social, Dubai",
      href: "#c" },
    { id: "d", title: "Desert camp booking site", note: "Web, Al Ain",
      href: "#d" },
    { id: "e", title: "Dhow tour campaign", note: "Ads, Sharjah",
      href: "#e" },
    { id: "f", title: "Dates gift boxes", note: "Packaging, Ajman",
      href: "#f" },
  ],
  ar: [
    { id: "a", title: "هوية سوق التوابل", note: "علامة، ديرة", href: "#a" },
    { id: "b", title: "قائمة مقهى الكورنيش", note: "طباعة، أبوظبي",
      href: "#b" },
    { id: "c", title: "إطلاق مجلس الشاي", note: "تواصل، دبي", href: "#c" },
    { id: "d", title: "موقع حجز مخيم الصحراء", note: "ويب، العين",
      href: "#d" },
    { id: "e", title: "حملة رحلات الداو", note: "إعلانات، الشارقة",
      href: "#e" },
    { id: "f", title: "علب هدايا التمر", note: "تغليف، عجمان", href: "#f" },
  ],
};
