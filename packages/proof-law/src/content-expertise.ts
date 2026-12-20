import { type T } from "./i18n";
import { marketingArabicOr } from "@payroll/contract";

export const EXPERTISE = {
  title: {
    en: "Expertise | Harbour Wynne Advocates",
    ar:
      marketingArabicOr("proof-law-content-expertise.k001",
        "Expertise | Harbour Wynne Advocates"),
  } as T,
  description: {
    en: "Six areas of commercial law, each led by a partner.",
    ar:
      marketingArabicOr("proof-law-content-expertise.k002",
        "Six areas of commercial law, each led by a partner."),
  } as T,
  eyebrow: { en: "Expertise", ar:
    marketingArabicOr("proof-law-content-expertise.k003", "Expertise") } as T,
  h1: { en: "Six areas, one standard of drafting.",
    ar:
      marketingArabicOr("proof-law-content-expertise.k004",
        "Six areas, one standard of drafting.") } as T,
  lede: {
    en: "Each area is led by a partner. Each is written the same way.",
    ar:
      marketingArabicOr("proof-law-content-expertise.k005",
        "Each area is led by a partner. Each is written the same way."),
  } as T,
  workLabel: { en: "Typical work", ar:
    marketingArabicOr("proof-law-content-expertise.k006",
      "Typical work") } as T,
  index: { en: "On this page", ar:
    marketingArabicOr("proof-law-content-expertise.k007",
      "On this page") } as T,
  action: { en: "Ask about this area", ar:
    marketingArabicOr("proof-law-content-expertise.k008",
      "Ask about this area") } as T,
};
