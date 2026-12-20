// Banner and panel wording, English and Arabic. Plain statements of
// what each choice does; no claim about any law or standard.
// ARABIC: written for layout and plain meaning; the attested-usage check
// (LEDGER 4cx) is still pending.
import { marketingArabicOr } from "@payroll/contract";
export interface Row { title: string; description: string }
export interface Texts {
  dir: "ltr" | "rtl";
  title: string; description: string;
  acceptAll: string; rejectAll: string; manage: string;
  prefsTitle: string; save: string; close: string; accept: string;
  rows: Record<"necessary" | "analytics" | "marketing" | "preferences",
    Row>;
}

export const EN: Texts = {
  dir: "ltr",
  title: "Your choice about cookies",
  description: "We use cookies the site needs to work. With your "
    + "agreement we also measure visits and show relevant adverts. "
    + "Nothing else runs until you choose.",
  acceptAll: "Accept all", rejectAll: "Reject all",
  manage: "Manage choices", prefsTitle: "Cookie choices",
  save: "Save my choices", close: "Close", accept: "Accept all",
  rows: {
    necessary: { title: "Needed for the site",
      description: "Keeps the site working and remembers this choice. "
        + "Always on." },
    analytics: { title: "Measuring visits",
      description: "Counts visits and pages so we can improve the "
        + "site." },
    marketing: { title: "Adverts",
      description: "Lets us measure our adverts and show you relevant "
        + "ones, including by sending sign-up and purchase events to "
        + "advertising platforms." },
    preferences: { title: "Your settings",
      description: "Remembers choices such as language." },
  },
};

export const AR: Texts = {
  dir: "rtl",
  title: marketingArabicOr("consent-texts.k001", "Your choice about cookies"),
  description:
    marketingArabicOr("consent-texts.k002",
      "We use cookies the site needs to work. With your agreement we "
      + "also measure visits and show relevant adverts. Nothing else runs "
      + "until you choose."),
  acceptAll: marketingArabicOr("consent-texts.k003", "Accept all"), rejectAll:
    marketingArabicOr("consent-texts.k004", "Reject all"),
  manage: marketingArabicOr("consent-texts.k005", "Manage choices"), prefsTitle:
    marketingArabicOr("consent-texts.k006", "Cookie choices"),
  save: marketingArabicOr("consent-texts.k007", "Save my choices"),
    close: marketingArabicOr("consent-texts.k008", "Close"), accept:
    marketingArabicOr("consent-texts.k009", "Accept all"),
  rows: {
    necessary: { title:
      marketingArabicOr("consent-texts.k010", "Needed for the site"),
      description:
        marketingArabicOr("consent-texts.k011",
          "Keeps the site working and remembers this choice. Always on.") },
    analytics: { title:
      marketingArabicOr("consent-texts.k012", "Measuring visits"),
      description:
        marketingArabicOr("consent-texts.k013",
          "Counts visits and pages so we can improve the site.") },
    marketing: { title: marketingArabicOr("consent-texts.k014", "Adverts"),
      description:
        marketingArabicOr("consent-texts.k015",
          "Lets us measure our adverts and show you relevant ones, "
          + "including by sending sign-up and purchase events to "
          + "advertising platforms.") },
    preferences: { title:
      marketingArabicOr("consent-texts.k016", "Your settings"),
      description:
        marketingArabicOr("consent-texts.k017",
          "Remembers choices such as language.") },
  },
};

export const TEXTS = { en: EN, ar: AR } as const;
export type Lang = keyof typeof TEXTS;
