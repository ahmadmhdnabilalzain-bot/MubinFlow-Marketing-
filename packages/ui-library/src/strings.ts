// The words the components themselves speak (labels for assistive
// technology and controls). Arabic is Modern Standard Arabic.
import type { MarketingLang } from "./theme";
import { marketingArabicOr } from "@payroll/contract";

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
  menu: marketingArabicOr("ui-library-strings.k001", "Menu"), closeMenu:
    marketingArabicOr("ui-library-strings.k002", "Close menu"),
    close:
    marketingArabicOr("ui-library-strings.k003", "Close"),
  previous: marketingArabicOr("ui-library-strings.k004", "Previous"), next:
    marketingArabicOr("ui-library-strings.k005", "Next"),
    play:
    marketingArabicOr("ui-library-strings.k006", "Play"),
    pause:
    marketingArabicOr("ui-library-strings.k007", "Pause"),
  skip: marketingArabicOr("ui-library-strings.k008", "Skip to content"),
  forDays: (n) => n === 1 ? "لمدة يوم واحد" : n === 2 ? "لمدة يومين"
    : n <= 10 ? `لمدة ${n} أيام` : `لمدة ${n} يومًا`,
  mostChosen: marketingArabicOr("ui-library-strings.k009", "Most chosen"),
  required: marketingArabicOr("ui-library-strings.k010", "required"), sent:
    marketingArabicOr("ui-library-strings.k011", "Thank you. We received it."),
  dismiss: marketingArabicOr("ui-library-strings.k012", "Dismiss"), breadcrumb:
    marketingArabicOr("ui-library-strings.k013", "Breadcrumb"),
    pages:
    marketingArabicOr("ui-library-strings.k014", "Pages"),
  page: marketingArabicOr("ui-library-strings.k015", "Page"),
    slide: marketingArabicOr("ui-library-strings.k016", "Slide"), of:
    marketingArabicOr("ui-library-strings.k017", "of"),
    zoom:
    marketingArabicOr("ui-library-strings.k018", "View larger"),
  compare:
    marketingArabicOr("ui-library-strings.k019", "Compare before and after"),
    accept:
    marketingArabicOr("ui-library-strings.k020", "Accept"),
    decline:
    marketingArabicOr("ui-library-strings.k021", "Decline"),
  days: marketingArabicOr("ui-library-strings.k022", "days"),
    hours: marketingArabicOr("ui-library-strings.k023", "hours"), minutes:
    marketingArabicOr("ui-library-strings.k024", "minutes"),
    seconds:
    marketingArabicOr("ui-library-strings.k025", "seconds"),
  ends: marketingArabicOr("ui-library-strings.k026", "Offer ends in"), language:
    marketingArabicOr("ui-library-strings.k027", "Language"),
    included:
    marketingArabicOr("ui-library-strings.k028", "Included"),
  notIncluded: marketingArabicOr("ui-library-strings.k029", "Not included"),
    stepOf:
    marketingArabicOr("ui-library-strings.k030", "Step"),
    total:
    marketingArabicOr("ui-library-strings.k031", "Total"),
  before: marketingArabicOr("ui-library-strings.k032", "Before"),
    after: marketingArabicOr("ui-library-strings.k033", "After"),
};

export const MARKETING_STRINGS: Record<MarketingLang, MarketingStrings> = {
  en, ar,
};
