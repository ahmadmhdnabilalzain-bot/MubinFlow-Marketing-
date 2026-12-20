// Banner and panel wording, English and Arabic. Plain statements of
// what each choice does; no claim about any law or standard.
// ARABIC: written for layout and plain meaning; the attested-usage check
// (LEDGER 4cx) is still pending.
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../../org/client-arabic/groups/consent-texts.json";
const arIn = marketingArabicIn("consent-texts", arGroup);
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
  title: arIn("k001", "Your choice about cookies"),
  description:
    arIn("k002",
      "We use cookies the site needs to work. With your agreement we "
      + "also measure visits and show relevant adverts. Nothing else runs "
      + "until you choose."),
  acceptAll: arIn("k003", "Accept all"), rejectAll: arIn("k004", "Reject all"),
  manage: arIn("k005", "Manage choices"), prefsTitle: arIn("k006",
    "Cookie choices"),
  save: arIn("k007", "Save my choices"), close: arIn("k008", "Close"),
    accept: arIn("k009", "Accept all"),
  rows: {
    necessary: { title: arIn("k010", "Needed for the site"),
      description:
        arIn("k011",
          "Keeps the site working and remembers this choice. Always on.") },
    analytics: { title: arIn("k012", "Measuring visits"),
      description:
        arIn("k013",
          "Counts visits and pages so we can improve the site.") },
    marketing: { title: arIn("k014", "Adverts"),
      description:
        arIn("k015",
          "Lets us measure our adverts and show you relevant ones, "
          + "including by sending sign-up and purchase events to "
          + "advertising platforms.") },
    preferences: { title: arIn("k016", "Your settings"),
      description: arIn("k017", "Remembers choices such as language.") },
  },
};

export const TEXTS = { en: EN, ar: AR } as const;
export type Lang = keyof typeof TEXTS;
