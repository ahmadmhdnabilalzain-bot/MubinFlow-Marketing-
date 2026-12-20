import type { Bi } from "./i18n";
import { marketingArabicOr } from "@payroll/contract";

export const HERO = {
  eyebrow: { en: "Jumeirah 1, Dubai", ar:
    marketingArabicOr("proof-clinic-content-home.k001",
      "Jumeirah 1, Dubai") } as Bi,
  title: {
    en: "A dentist visit that feels unhurried.",
    ar:
      marketingArabicOr("proof-clinic-content-home.k002",
        "A dentist visit that feels unhurried."),
  } as Bi,
  lead: {
    en: "Clear prices, one doctor from start to finish, and "
      + "evening appointments that fit a working day.",
    ar:
      marketingArabicOr("proof-clinic-content-home.k003",
        "Clear prices, one doctor from start to finish, and evening "
        + "appointments that fit a working day."),
  } as Bi,
  trust: {
    en: "We call within two working hours to confirm.",
    ar:
      marketingArabicOr("proof-clinic-content-home.k004",
        "We call within two working hours to confirm."),
  } as Bi,
};

export const FACTS: { value: Bi; label: Bi }[] = [
  { value: { en: "9pm", ar:
    marketingArabicOr("proof-clinic-content-home.k005", "9pm") },
    label: { en: "last appointment, six days a week",
      ar:
        marketingArabicOr("proof-clinic-content-home.k006",
          "last appointment, six days a week") } },
  { value: { en: "1 doctor", ar:
    marketingArabicOr("proof-clinic-content-home.k007", "1 doctor") },
    label: { en: "from first look to final check",
      ar:
        marketingArabicOr("proof-clinic-content-home.k008",
          "from first look to final check") } },
  { value: { en: "AED 0", ar:
    marketingArabicOr("proof-clinic-content-home.k009", "AED 0") },
    label: { en: "surprises: the price is agreed first",
      ar:
        marketingArabicOr("proof-clinic-content-home.k010",
          "surprises: the price is agreed first") } },
];

export const STEPS: { title: Bi; text: Bi }[] = [
  { title: { en: "Tell us when", ar:
    marketingArabicOr("proof-clinic-content-home.k011", "Tell us when") },
    text: { en: "Pick a day and a time window. Two minutes.",
      ar:
        marketingArabicOr("proof-clinic-content-home.k012",
          "Pick a day and a time window. Two minutes.") } },
  { title: { en: "We call you", ar:
    marketingArabicOr("proof-clinic-content-home.k013", "We call you") },
    text: { en: "A coordinator confirms the slot and answers "
      + "questions.", ar:
        marketingArabicOr("proof-clinic-content-home.k014",
          "A coordinator confirms the slot and answers questions.") } },
  { title: { en: "See your doctor", ar:
    marketingArabicOr("proof-clinic-content-home.k015", "See your doctor") },
    text: { en: "A plan and a price on paper before any "
      + "treatment.", ar:
        marketingArabicOr("proof-clinic-content-home.k016",
          "A plan and a price on paper before any treatment.") } },
];

export const SECTION = {
  services: { en: "What we treat", ar:
    marketingArabicOr("proof-clinic-content-home.k017",
      "What we treat") } as Bi,
  all: { en: "See all services and prices",
    ar:
      marketingArabicOr("proof-clinic-content-home.k018",
        "See all services and prices") } as Bi,
  steps: { en: "How a first visit works",
    ar:
      marketingArabicOr("proof-clinic-content-home.k019",
        "How a first visit works") } as Bi,
  doctors: { en: "Meet the doctors", ar:
    marketingArabicOr("proof-clinic-content-home.k020",
      "Meet the doctors") } as Bi,
  visit: { en: "Find us", ar:
    marketingArabicOr("proof-clinic-content-home.k021", "Find us") } as Bi,
  cta: { en: "Ready when you are.", ar:
    marketingArabicOr("proof-clinic-content-home.k022",
      "Ready when you are.") } as Bi,
  ctaText: {
    en: "Choose a day and we will do the rest.",
    ar:
      marketingArabicOr("proof-clinic-content-home.k023",
        "Choose a day and we will do the rest."),
  } as Bi,
};
