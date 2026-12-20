import type { Words } from "./types";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../../../org/client-arabic/groups/forms-words.json";
const arIn = marketingArabicIn("forms-words", arGroup);

/** Sample words: English and formal Modern Standard Arabic (4rh). */
export const W: Words = {
  en: { name: "Full name", nameHint: "As it appears on your Emirates ID.",
    email: "Work email", emailErr: "Enter an address like name@company.ae.",
    phone: "Mobile number", phoneHint: "UAE numbers only.",
    code: "Verification code", digit: "Digit", of: "of",
    alerts: "Email me about progress", terms: "I accept the terms",
    all: "Select all", plan: "Plan", monthly: "Monthly", yearly: "Yearly",
    budget: "Monthly budget", aed: "AED", pieces: "Pieces", less: "Fewer",
    more: "More", loading: "Loading your brief", thinking: "Thinking",
    sample: "Your brief", company: "Company",
    companyV: "Majlis Tea House",
    saved: "Saved just now.", codeBad: "Verification code (wrong)",
    verified: "Number verified." },
  ar: { name: arIn("k001", "Full name"), nameHint:
    arIn("k002", "As it appears on your Emirates ID."),
    email: arIn("k003", "Work email"),
    emailErr: arIn("k004", "Enter an address like name@company.ae."),
    phone: arIn("k005", "Mobile number"), phoneHint: arIn("k006",
      "UAE numbers only."),
    code: arIn("k007", "Verification code"), digit: arIn("k008", "Digit"),
      of: arIn("k009", "of"),
    alerts: arIn("k010", "Email me about progress"), terms: arIn("k011",
      "I accept the terms"),
    all: arIn("k012", "Select all"), plan: arIn("k013", "Plan"),
      monthly: arIn("k014", "Monthly"), yearly:
      arIn("k015", "Yearly"),
    budget: arIn("k016", "Monthly budget"), aed: arIn("k017", "AED"),
      pieces: arIn("k018", "Pieces"),
    less: arIn("k019", "Fewer"), more: arIn("k020", "More"),
      loading: arIn("k021", "Loading your brief"),
    thinking: arIn("k022", "Thinking"), sample: arIn("k023", "Your brief"),
      company: arIn("k024", "Company"),
    companyV: arIn("k025", "Majlis Tea House"),
    saved: arIn("k026", "Saved just now."), codeBad:
      arIn("k027", "Verification code (wrong)"),
    verified: arIn("k028", "Number verified.") },
};
