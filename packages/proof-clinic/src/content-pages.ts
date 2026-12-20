import type { Bi } from "./i18n";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/proof-clinic-content-pages.json";
const arIn = marketingArabicIn("proof-clinic-content-pages", arGroup);

export const SERVICES_PAGE = {
  title: { en: "Services and prices", ar:
    arIn("k001", "Services and prices") } as Bi,
  lead: {
    en: "Every price is a starting price and is confirmed in "
      + "writing before treatment.",
    ar:
      arIn("k002",
        "Every price is a starting price and is confirmed in writing "
        + "before treatment."),
  } as Bi,
  from: { en: "From AED", ar: arIn("k003", "From AED") } as Bi,
  aed: { en: "", ar: "درهم" } as Bi,
  minutes: { en: "min", ar: arIn("k004", "min") } as Bi,
  cta: { en: "Book a visit", ar: arIn("k005", "Book a visit") } as Bi,
};

export const DOCTORS_PAGE = {
  title: { en: "Four dentists, one standard",
    ar: arIn("k006", "Four dentists, one standard") } as Bi,
  lead: {
    en: "You see the same doctor each time. Here is who does "
      + "what, and the languages they speak.",
    ar:
      arIn("k007",
        "You see the same doctor each time. Here is who does what, and "
        + "the languages they speak."),
  } as Bi,
  speaks: { en: "Speaks", ar: arIn("k008", "Speaks") } as Bi,
  cta: { en: "Book with a doctor", ar:
    arIn("k009", "Book with a doctor") } as Bi,
};

export const BOOK_PAGE = {
  title: { en: "Book a visit", ar: arIn("k010", "Book a visit") } as Bi,
  lead: {
    en: "No payment now. We call within two working hours to "
      + "confirm.",
    ar:
      arIn("k011",
        "No payment now. We call within two working hours to confirm."),
  } as Bi,
  call: { en: "Prefer to talk? Call", ar:
    arIn("k012", "Prefer to talk? Call") } as Bi,
  demo: {
    en: "Demonstration site: nothing is sent.",
    ar: arIn("k013", "Demonstration site: nothing is sent."),
  } as Bi,
};

export const FOOTER = {
  line: {
    en: "An invented clinic for a design proof. Not a real "
      + "practice.",
    ar:
      arIn("k014",
        "An invented clinic for a design proof. Not a real practice."),
  } as Bi,
  skip: { en: "Skip to content", ar: arIn("k015", "Skip to content") } as Bi,
};
