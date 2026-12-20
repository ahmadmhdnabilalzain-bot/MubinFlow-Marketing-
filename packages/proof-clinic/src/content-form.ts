import type { Bi } from "./i18n";
import { marketingArabicOr } from "@payroll/contract";

export type FieldId =
  | "name" | "mobile" | "email" | "service" | "day" | "slot"
  | "consent";

export const LABELS: Record<FieldId, Bi> = {
  name: { en: "Full name", ar:
    marketingArabicOr("proof-clinic-content-form.k001", "Full name") },
  mobile: { en: "Mobile number", ar:
    marketingArabicOr("proof-clinic-content-form.k002", "Mobile number") },
  email: { en: "Email (optional)",
    ar:
      marketingArabicOr("proof-clinic-content-form.k003", "Email (optional)") },
  service: { en: "What do you need?", ar:
    marketingArabicOr("proof-clinic-content-form.k004", "What do you need?") },
  day: { en: "Preferred day", ar:
    marketingArabicOr("proof-clinic-content-form.k005", "Preferred day") },
  slot: { en: "Time window", ar:
    marketingArabicOr("proof-clinic-content-form.k006", "Time window") },
  consent: {
    en: "You may call me about this booking.",
    ar:
      marketingArabicOr("proof-clinic-content-form.k007",
        "You may call me about this booking."),
  },
};

export const HINTS: Partial<Record<FieldId, Bi>> = {
  mobile: { en: "For example 050 123 4567",
    ar:
      marketingArabicOr("proof-clinic-content-form.k008",
        "For example 050 123 4567") },
};

export const SLOTS: { id: string; label: Bi }[] = [
  { id: "morning", label: { en: "Morning", ar:
    marketingArabicOr("proof-clinic-content-form.k009", "Morning") } },
  { id: "afternoon", label: { en: "Afternoon", ar:
    marketingArabicOr("proof-clinic-content-form.k010", "Afternoon") } },
  { id: "evening", label: { en: "Evening", ar:
    marketingArabicOr("proof-clinic-content-form.k011", "Evening") } },
];

export const ADD_EMAIL: Bi = { en: "Add an email (optional)",
  ar:
    marketingArabicOr("proof-clinic-content-form.k012",
      "Add an email (optional)") };

export const CHOOSE: Bi = { en: "Choose a service",
  ar: marketingArabicOr("proof-clinic-content-form.k013", "Choose a service") };

export const ERRORS = {
  name: {
    en: "Enter your name, at least two letters.",
    ar:
      marketingArabicOr("proof-clinic-content-form.k014",
        "Enter your name, at least two letters."),
  },
  mobile: {
    en: "Enter a UAE mobile, such as 050 123 4567.",
    ar:
      marketingArabicOr("proof-clinic-content-form.k015",
        "Enter a UAE mobile, such as 050 123 4567."),
  },
  email: {
    en: "That email looks incomplete.",
    ar:
      marketingArabicOr("proof-clinic-content-form.k016",
        "That email looks incomplete."),
  },
  service: { en: "Choose a service.", ar:
    marketingArabicOr("proof-clinic-content-form.k017", "Choose a service.") },
  day: {
    en: "Choose a day within the next 60 days.",
    ar:
      marketingArabicOr("proof-clinic-content-form.k018",
        "Choose a day within the next 60 days."),
  },
  slot: { en: "Choose a time window.", ar:
    marketingArabicOr("proof-clinic-content-form.k019",
      "Choose a time window.") },
  consent: {
    en: "Please allow us to call you.",
    ar:
      marketingArabicOr("proof-clinic-content-form.k020",
        "Please allow us to call you."),
  },
} satisfies Record<Exclude<FieldId, never>, Bi>;

export const STATES = {
  summary: {
    en: "Please fix the highlighted fields.",
    ar:
      marketingArabicOr("proof-clinic-content-form.k021",
        "Please fix the highlighted fields."),
  },
  sending: { en: "Sending...", ar:
    marketingArabicOr("proof-clinic-content-form.k022", "Sending...") },
  submit: { en: "Request this visit", ar:
    marketingArabicOr("proof-clinic-content-form.k023", "Request this visit") },
  okTitle: { en: "Request received", ar:
    marketingArabicOr("proof-clinic-content-form.k024", "Request received") },
  okText: {
    en: "We will call you within two working hours.",
    ar:
      marketingArabicOr("proof-clinic-content-form.k025",
        "We will call you within two working hours."),
  },
  ref: { en: "Reference", ar:
    marketingArabicOr("proof-clinic-content-form.k026", "Reference") },
  failTitle: { en: "That did not send", ar:
    marketingArabicOr("proof-clinic-content-form.k027", "That did not send") },
  failText: {
    en: "Your answers are kept. Try again, or call us.",
    ar:
      marketingArabicOr("proof-clinic-content-form.k028",
        "Your answers are kept. Try again, or call us."),
  },
  retry: { en: "Try again", ar:
    marketingArabicOr("proof-clinic-content-form.k029", "Try again") },
  again: { en: "Make another request", ar:
    marketingArabicOr("proof-clinic-content-form.k030",
      "Make another request") },
} satisfies Record<string, Bi>;

export type ClientMessages = {
  errors: Record<string, string>;
  states: Record<string, string>;
};
