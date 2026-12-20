import type { Bi, PageId } from "./i18n";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/proof-clinic-content-core.json";
const arIn = marketingArabicIn("proof-clinic-content-core", arGroup);

export const BRAND: Bi = { en: "Sadaf Dental", ar:
  arIn("k001", "Sadaf Dental") };
export const SITE_URL = "https://sadaf-dental.example";

export const NAV: { page: PageId; label: Bi }[] = [
  { page: "home", label: { en: "Home", ar: arIn("k002", "Home") } },
  { page: "services", label: { en: "Services", ar: arIn("k003", "Services") } },
  { page: "doctors", label: { en: "Doctors", ar: arIn("k004", "Doctors") } },
  { page: "book", label: { en: "Book", ar: arIn("k005", "Book") } },
];

export const LANG_SWITCH: Bi = { en: "العربية", ar: "English" };

export const BOOK_CTA: Bi = { en: "Book a visit", ar:
  arIn("k006", "Book a visit") };

export const META: Record<PageId, { title: Bi; description: Bi }> = {
  home: {
    title: {
      en: "Sadaf Dental | Family dentist in Jumeirah, Dubai",
      ar: arIn("k007", "Sadaf Dental | Family dentist in Jumeirah, Dubai"),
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
      ar: arIn("k008", "Dental services and prices | Sadaf Dental"),
    },
    description: {
      en: "Check-ups, whitening, aligners, implants and more, "
        + "each with a time and a starting price.",
      ar:
        arIn("k009",
          "Check-ups, whitening, aligners, implants and more, each with "
          + "a time and a starting price."),
    },
  },
  doctors: {
    title: {
      en: "Our doctors | Sadaf Dental",
      ar: arIn("k010", "Our doctors | Sadaf Dental"),
    },
    description: {
      en: "Four dentists, what each one does best and the "
        + "languages they speak.",
      ar:
        arIn("k011",
          "Four dentists, what each one does best and the languages they "
          + "speak."),
    },
  },
  book: {
    title: {
      en: "Book a visit | Sadaf Dental",
      ar: arIn("k012", "Book a visit | Sadaf Dental"),
    },
    description: {
      en: "Choose a day and a time. We call to confirm within "
        + "two working hours.",
      ar:
        arIn("k013",
          "Choose a day and a time. We call to confirm within two "
          + "working hours."),
    },
  },
};

export const HOURS: Bi = {
  en: "Sat to Thu 8am to 9pm, Fri 2pm to 9pm",
  ar: arIn("k014", "Sat to Thu 8am to 9pm, Fri 2pm to 9pm"),
};

export const ADDRESS: Bi = {
  en: "Jumeirah 1, Beach Road, Dubai",
  ar: arIn("k015", "Jumeirah 1, Beach Road, Dubai"),
};

export const PHONE = "+971 4 555 0142";
