import type { Bi, PageId } from "./i18n";
import { marketingArabicOr } from "@payroll/contract";

export const BRAND: Bi = { en: "Sadaf Dental", ar:
  marketingArabicOr("proof-clinic-content-core.k001", "Sadaf Dental") };
export const SITE_URL = "https://sadaf-dental.example";

export const NAV: { page: PageId; label: Bi }[] = [
  { page: "home", label: { en: "Home", ar:
    marketingArabicOr("proof-clinic-content-core.k002", "Home") } },
  { page: "services", label: { en: "Services", ar:
    marketingArabicOr("proof-clinic-content-core.k003", "Services") } },
  { page: "doctors", label: { en: "Doctors", ar:
    marketingArabicOr("proof-clinic-content-core.k004", "Doctors") } },
  { page: "book", label: { en: "Book", ar:
    marketingArabicOr("proof-clinic-content-core.k005", "Book") } },
];

export const LANG_SWITCH: Bi = { en: "العربية", ar: "English" };

export const BOOK_CTA: Bi = { en: "Book a visit", ar:
  marketingArabicOr("proof-clinic-content-core.k006", "Book a visit") };

export const META: Record<PageId, { title: Bi; description: Bi }> = {
  home: {
    title: {
      en: "Sadaf Dental | Family dentist in Jumeirah, Dubai",
      ar:
        marketingArabicOr("proof-clinic-content-core.k007",
          "Sadaf Dental | Family dentist in Jumeirah, Dubai"),
    },
    description: {
      en: "A calm dental clinic in Jumeirah 1. Clear prices, "
        + "evening and weekend visits, English and Arabic.",
      ar: "عيادة أسنان هادئة في جميرا 1. أسعار واضحة، ومواعيد "
        + "مسائية وفي عطلة الأسبوع، بالعربية والإنجليزية.",
    },
  },
  services: {
    title: {
      en: "Dental services and prices | Sadaf Dental",
      ar:
        marketingArabicOr("proof-clinic-content-core.k008",
          "Dental services and prices | Sadaf Dental"),
    },
    description: {
      en: "Check-ups, whitening, aligners, implants and more, "
        + "each with a time and a starting price.",
      ar:
        marketingArabicOr("proof-clinic-content-core.k009",
          "Check-ups, whitening, aligners, implants and more, each with "
          + "a time and a starting price."),
    },
  },
  doctors: {
    title: {
      en: "Our doctors | Sadaf Dental",
      ar:
        marketingArabicOr("proof-clinic-content-core.k010",
          "Our doctors | Sadaf Dental"),
    },
    description: {
      en: "Four dentists, what each one does best and the "
        + "languages they speak.",
      ar:
        marketingArabicOr("proof-clinic-content-core.k011",
          "Four dentists, what each one does best and the languages they "
          + "speak."),
    },
  },
  book: {
    title: {
      en: "Book a visit | Sadaf Dental",
      ar:
        marketingArabicOr("proof-clinic-content-core.k012",
          "Book a visit | Sadaf Dental"),
    },
    description: {
      en: "Choose a day and a time. We call to confirm within "
        + "two working hours.",
      ar:
        marketingArabicOr("proof-clinic-content-core.k013",
          "Choose a day and a time. We call to confirm within two "
          + "working hours."),
    },
  },
};

export const HOURS: Bi = {
  en: "Sat to Thu 8am to 9pm, Fri 2pm to 9pm",
  ar:
    marketingArabicOr("proof-clinic-content-core.k014",
      "Sat to Thu 8am to 9pm, Fri 2pm to 9pm"),
};

export const ADDRESS: Bi = {
  en: "Jumeirah 1, Beach Road, Dubai",
  ar:
    marketingArabicOr("proof-clinic-content-core.k015",
      "Jumeirah 1, Beach Road, Dubai"),
};

export const PHONE = "+971 4 555 0142";
