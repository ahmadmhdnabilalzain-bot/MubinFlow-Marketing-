import type { Bi } from "./i18n";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/proof-clinic-content-form.json";
const arIn = marketingArabicIn("proof-clinic-content-form", arGroup);

export type FieldId =
  | "name" | "mobile" | "email" | "service" | "day" | "slot"
  | "consent";

export const LABELS: Record<FieldId, Bi> = {
  name: { en: "Full name", ar: arIn("k001", "Full name") },
  mobile: { en: "Mobile number", ar: arIn("k002", "Mobile number") },
  email: { en: "Email (optional)",
    ar: arIn("k003", "Email (optional)") },
  service: { en: "What do you need?", ar: arIn("k004", "What do you need?") },
  day: { en: "Preferred day", ar: arIn("k005", "Preferred day") },
  slot: { en: "Time window", ar: arIn("k006", "Time window") },
  consent: {
    en: "You may call me about this booking.",
    ar: arIn("k007", "You may call me about this booking."),
  },
};

export const HINTS: Partial<Record<FieldId, Bi>> = {
  mobile: { en: "For example 050 123 4567",
    ar: arIn("k008", "For example 050 123 4567") },
};

export const SLOTS: { id: string; label: Bi }[] = [
  { id: "morning", label: { en: "Morning", ar: arIn("k009", "Morning") } },
  { id: "afternoon", label: { en: "Afternoon", ar:
    arIn("k010", "Afternoon") } },
  { id: "evening", label: { en: "Evening", ar: arIn("k011", "Evening") } },
];

export const ADD_EMAIL: Bi = { en: "Add an email (optional)",
  ar: arIn("k012", "Add an email (optional)") };

export const CHOOSE: Bi = { en: "Choose a service",
  ar: arIn("k013", "Choose a service") };

export const ERRORS = {
  name: {
    en: "Enter your name, at least two letters.",
    ar: arIn("k014", "Enter your name, at least two letters."),
  },
  mobile: {
    en: "Enter a UAE mobile, such as 050 123 4567.",
    ar: arIn("k015", "Enter a UAE mobile, such as 050 123 4567."),
  },
  email: {
    en: "That email looks incomplete.",
    ar: arIn("k016", "That email looks incomplete."),
  },
  service: { en: "Choose a service.", ar: arIn("k017", "Choose a service.") },
  day: {
    en: "Choose a day within the next 60 days.",
    ar: arIn("k018", "Choose a day within the next 60 days."),
  },
  slot: { en: "Choose a time window.", ar:
    arIn("k019", "Choose a time window.") },
  consent: {
    en: "Please allow us to call you.",
    ar: arIn("k020", "Please allow us to call you."),
  },
} satisfies Record<Exclude<FieldId, never>, Bi>;

export const STATES = {
  summary: {
    en: "Please fix the highlighted fields.",
    ar: arIn("k021", "Please fix the highlighted fields."),
  },
  sending: { en: "Sending...", ar: arIn("k022", "Sending...") },
  submit: { en: "Request this visit", ar: arIn("k023", "Request this visit") },
  okTitle: { en: "Request received", ar: arIn("k024", "Request received") },
  okText: {
    en: "We will call you within two working hours.",
    ar: arIn("k025", "We will call you within two working hours."),
  },
  ref: { en: "Reference", ar: arIn("k026", "Reference") },
  failTitle: { en: "That did not send", ar: arIn("k027", "That did not send") },
  failText: {
    en: "Your answers are kept. Try again, or call us.",
    ar: arIn("k028", "Your answers are kept. Try again, or call us."),
  },
  retry: { en: "Try again", ar: arIn("k029", "Try again") },
  again: { en: "Make another request", ar:
    arIn("k030", "Make another request") },
} satisfies Record<string, Bi>;

export type ClientMessages = {
  errors: Record<string, string>;
  states: Record<string, string>;
};
