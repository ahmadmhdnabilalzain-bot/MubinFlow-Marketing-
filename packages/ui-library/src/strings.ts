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
  forDays: (n) => n === 1 ? "لمدة يوم واحد" : n === 2 ? "لمدة يومين"
    : n <= 10 ? `لمدة ${n} أيام` : `لمدة ${n} يومًا`,
  mostChosen: arIn("k009", "Most chosen"),
  required: arIn("k010", "required"), sent: arIn("k011",
    "Thank you. We received it."),
  dismiss: arIn("k012", "Dismiss"), breadcrumb: arIn("k013", "Breadcrumb"),
    pages: arIn("k014", "Pages"),
  page: arIn("k015", "Page"), slide: arIn("k016", "Slide"), of: arIn("k017",
    "of"), zoom: arIn("k018", "View larger"),
  compare: arIn("k019", "Compare before and after"), accept: arIn("k020",
    "Accept"), decline:
    arIn("k021", "Decline"),
  days: arIn("k022", "days"), hours: arIn("k023", "hours"),
    minutes: arIn("k024", "minutes"), seconds:
    arIn("k025", "seconds"),
  ends: arIn("k026", "Offer ends in"), language: arIn("k027", "Language"),
    included:
    arIn("k028", "Included"),
  notIncluded: arIn("k029", "Not included"), stepOf: arIn("k030", "Step"),
    total: arIn("k031", "Total"),
  before: arIn("k032", "Before"), after: arIn("k033", "After"),
};

export const MARKETING_STRINGS: Record<MarketingLang, MarketingStrings> = {
  en, ar,
};
