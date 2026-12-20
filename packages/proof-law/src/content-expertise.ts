import { type T } from "./i18n";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/proof-law-content-expertise.json";
const arIn = marketingArabicIn("proof-law-content-expertise", arGroup);

export const EXPERTISE = {
  title: {
    en: "Expertise | Harbour Wynne Advocates",
    ar: arIn("k001", "Expertise | Harbour Wynne Advocates"),
  } as T,
  description: {
    en: "Six areas of commercial law, each led by a partner.",
    ar: arIn("k002", "Six areas of commercial law, each led by a partner."),
  } as T,
  eyebrow: { en: "Expertise", ar: arIn("k003", "Expertise") } as T,
  h1: { en: "Six areas, one standard of drafting.",
    ar: arIn("k004", "Six areas, one standard of drafting.") } as T,
  lede: {
    en: "Each area is led by a partner. Each is written the same way.",
    ar:
      arIn("k005",
        "Each area is led by a partner. Each is written the same way."),
  } as T,
  workLabel: { en: "Typical work", ar: arIn("k006", "Typical work") } as T,
  index: { en: "On this page", ar: arIn("k007", "On this page") } as T,
  action: { en: "Ask about this area", ar:
    arIn("k008", "Ask about this area") } as T,
};
