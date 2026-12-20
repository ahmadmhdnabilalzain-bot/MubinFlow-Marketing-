// The words the components themselves speak (labels for assistive
// technology and controls). Arabic is Modern Standard Arabic.
import type { MarketingLang } from "./theme";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/ui-library-strings.json";
const arIn = marketingArabicIn("ui-library-strings", arGroup);

export type MarketingStrings = {
  menu: string; closeMenu: string; close: string; previous: string;
  next: string; play: string; pause: string; skip: string;
  forDays: (n: number) => string;
  mostChosen: string; required: string; sent: string;
  dismiss: string; breadcrumb: string; pages: string; page: string;
  slide: string; of: string; zoom: string; compare: string;
  accept: string; decline: string; days: string; hours: string;
  minutes: string; seconds: string; ends: string; language: string;
  included: string; notIncluded: string; stepOf: string; total: string;
  before: string; after: string;
};

const en: MarketingStrings = {
  menu: "Menu", closeMenu: "Close menu", close: "Close",
  previous: "Previous", next: "Next", play: "Play", pause: "Pause",
  skip: "Skip to content",
  forDays: (n) => `for ${n} ${n === 1 ? "day" : "days"}`,
  mostChosen: "Most chosen",
  required: "required", sent: "Thank you. We received it.",
  dismiss: "Dismiss", breadcrumb: "Breadcrumb", pages: "Pages",
  page: "Page", slide: "Slide", of: "of", zoom: "View larger",
  compare: "Compare before and after", accept: "Accept",
  decline: "Decline", days: "days", hours: "hours", minutes: "minutes",
  seconds: "seconds", ends: "Offer ends in", language: "Language",
  included: "Included", notIncluded: "Not included", stepOf: "Step",
  total: "Total", before: "Before", after: "After",
};

const ar: MarketingStrings = {
  menu: arIn("k001", "Menu"), closeMenu: arIn("k002", "Close menu"),
    close: arIn("k003", "Close"),
  previous: arIn("k004", "Previous"), next: arIn("k005", "Next"),
    play: arIn("k006", "Play"), pause:
    arIn("k007", "Pause"),
  skip: arIn("k008", "Skip to content"),
  forDays: (n) => n === 1 ? arIn("k009", "for one day") : n === 2 ?
    arIn("k010", "for two days")
    : n <= 10 ? arIn("k011", `for ${n} days`, { s0: n }) : arIn("k012",
      `for ${n} days`, { s0: n }),
  mostChosen: arIn("k013", "Most chosen"),
  required: arIn("k014", "required"), sent: arIn("k015",
    "Thank you. We received it."),
  dismiss: arIn("k016", "Dismiss"), breadcrumb: arIn("k017", "Breadcrumb"),
    pages: arIn("k018", "Pages"),
  page: arIn("k019", "Page"), slide: arIn("k020", "Slide"), of: arIn("k021",
    "of"), zoom: arIn("k022", "View larger"),
  compare: arIn("k023", "Compare before and after"), accept: arIn("k024",
    "Accept"), decline:
    arIn("k025", "Decline"),
  days: arIn("k026", "days"), hours: arIn("k027", "hours"),
    minutes: arIn("k028", "minutes"), seconds:
    arIn("k029", "seconds"),
  ends: arIn("k030", "Offer ends in"), language: arIn("k031", "Language"),
    included:
    arIn("k032", "Included"),
  notIncluded: arIn("k033", "Not included"), stepOf: arIn("k034", "Step"),
    total: arIn("k035", "Total"),
  before: arIn("k036", "Before"), after: arIn("k037", "After"),
};

export const MARKETING_STRINGS: Record<MarketingLang, MarketingStrings> = {
  en, ar,
};
