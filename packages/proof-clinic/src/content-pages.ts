import type { Bi } from "./i18n";
import { marketingArabicOr } from "@payroll/contract";

export const SERVICES_PAGE = {
  title: { en: "Services and prices", ar:
    marketingArabicOr("proof-clinic-content-pages.k001",
      "Services and prices") } as Bi,
  lead: {
    en: "Every price is a starting price and is confirmed in "
      + "writing before treatment.",
    ar:
      marketingArabicOr("proof-clinic-content-pages.k002",
        "Every price is a starting price and is confirmed in writing "
        + "before treatment."),
  } as Bi,
  from: { en: "From AED", ar:
    marketingArabicOr("proof-clinic-content-pages.k003", "From AED") } as Bi,
  aed: { en: "", ar: "درهم" } as Bi,
  minutes: { en: "min", ar:
    marketingArabicOr("proof-clinic-content-pages.k004", "min") } as Bi,
  cta: { en: "Book a visit", ar:
    marketingArabicOr("proof-clinic-content-pages.k005",
      "Book a visit") } as Bi,
};

export const DOCTORS_PAGE = {
  title: { en: "Four dentists, one standard",
    ar:
      marketingArabicOr("proof-clinic-content-pages.k006",
        "Four dentists, one standard") } as Bi,
  lead: {
    en: "You see the same doctor each time. Here is who does "
      + "what, and the languages they speak.",
    ar:
      marketingArabicOr("proof-clinic-content-pages.k007",
        "You see the same doctor each time. Here is who does what, and "
        + "the languages they speak."),
  } as Bi,
  speaks: { en: "Speaks", ar:
    marketingArabicOr("proof-clinic-content-pages.k008", "Speaks") } as Bi,
  cta: { en: "Book with a doctor", ar:
    marketingArabicOr("proof-clinic-content-pages.k009",
      "Book with a doctor") } as Bi,
};

export const BOOK_PAGE = {
  title: { en: "Book a visit", ar:
    marketingArabicOr("proof-clinic-content-pages.k010",
      "Book a visit") } as Bi,
  lead: {
    en: "No payment now. We call within two working hours to "
      + "confirm.",
    ar:
      marketingArabicOr("proof-clinic-content-pages.k011",
        "No payment now. We call within two working hours to confirm."),
  } as Bi,
  call: { en: "Prefer to talk? Call", ar:
    marketingArabicOr("proof-clinic-content-pages.k012",
      "Prefer to talk? Call") } as Bi,
  demo: {
    en: "Demonstration site: nothing is sent.",
    ar:
      marketingArabicOr("proof-clinic-content-pages.k013",
        "Demonstration site: nothing is sent."),
  } as Bi,
};

export const FOOTER = {
  line: {
    en: "An invented clinic for a design proof. Not a real "
      + "practice.",
    ar:
      marketingArabicOr("proof-clinic-content-pages.k014",
        "An invented clinic for a design proof. Not a real practice."),
  } as Bi,
  skip: { en: "Skip to content", ar:
    marketingArabicOr("proof-clinic-content-pages.k015",
      "Skip to content") } as Bi,
};
