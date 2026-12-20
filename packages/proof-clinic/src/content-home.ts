import type { Bi } from "./i18n";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/proof-clinic-content-home.json";
const arIn = marketingArabicIn("proof-clinic-content-home", arGroup);

export const HERO = {
  eyebrow: { en: "Jumeirah 1, Dubai", ar:
    arIn("k001", "Jumeirah 1, Dubai") } as Bi,
  title: {
    en: "A dentist visit that feels unhurried.",
    ar: arIn("k002", "A dentist visit that feels unhurried."),
  } as Bi,
  lead: {
    en: "Clear prices, one doctor from start to finish, and "
      + "evening appointments that fit a working day.",
    ar:
      arIn("k003",
        "Clear prices, one doctor from start to finish, and evening "
        + "appointments that fit a working day."),
  } as Bi,
  trust: {
    en: "We call within two working hours to confirm.",
    ar: arIn("k004", "We call within two working hours to confirm."),
  } as Bi,
};

export const FACTS: { value: Bi; label: Bi }[] = [
  { value: { en: "9pm", ar: arIn("k005", "9pm") },
    label: { en: "last appointment, six days a week",
      ar: arIn("k006", "last appointment, six days a week") } },
  { value: { en: "1 doctor", ar: arIn("k007", "1 doctor") },
    label: { en: "from first look to final check",
      ar: arIn("k008", "from first look to final check") } },
  { value: { en: "AED 0", ar: arIn("k009", "AED 0") },
    label: { en: "surprises: the price is agreed first",
      ar: arIn("k010", "surprises: the price is agreed first") } },
];

export const STEPS: { title: Bi; text: Bi }[] = [
  { title: { en: "Tell us when", ar: arIn("k011", "Tell us when") },
    text: { en: "Pick a day and a time window. Two minutes.",
      ar: arIn("k012", "Pick a day and a time window. Two minutes.") } },
  { title: { en: "We call you", ar: arIn("k013", "We call you") },
    text: { en: "A coordinator confirms the slot and answers "
      + "questions.", ar:
        arIn("k014",
          "A coordinator confirms the slot and answers questions.") } },
  { title: { en: "See your doctor", ar: arIn("k015", "See your doctor") },
    text: { en: "A plan and a price on paper before any "
      + "treatment.", ar:
        arIn("k016",
          "A plan and a price on paper before any treatment.") } },
];

export const SECTION = {
  services: { en: "What we treat", ar: arIn("k017", "What we treat") } as Bi,
  all: { en: "See all services and prices",
    ar: arIn("k018", "See all services and prices") } as Bi,
  steps: { en: "How a first visit works",
    ar: arIn("k019", "How a first visit works") } as Bi,
  doctors: { en: "Meet the doctors", ar:
    arIn("k020", "Meet the doctors") } as Bi,
  visit: { en: "Find us", ar: arIn("k021", "Find us") } as Bi,
  cta: { en: "Ready when you are.", ar:
    arIn("k022", "Ready when you are.") } as Bi,
  ctaText: {
    en: "Choose a day and we will do the rest.",
    ar: arIn("k023", "Choose a day and we will do the rest."),
  } as Bi,
};
