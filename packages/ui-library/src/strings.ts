// The words the components themselves speak (labels for assistive
// technology and controls). Arabic is Modern Standard Arabic.
import type { MarketingLang } from "./theme";
import { clientLine } from "../../../org/client-arabic/lines";

export type MarketingStrings = {
  menu: string; closeMenu: string; close: string; previous: string;
  next: string; play: string; pause: string; skip: string;
  forDays: (n: number) => string;
  mostChosen: string; required: string; sent: string;
  sendFailed: string;
  dismiss: string; breadcrumb: string; pages: string; page: string;
  slide: string; of: string; zoom: string; compare: string;
  accept: string; decline: string; days: string; hours: string;
  minutes: string; seconds: string; ends: string; language: string;
  included: string; notIncluded: string; stepOf: string; total: string;
  before: string; after: string;
};

// Lines of the gated store (group `ui-words`, LEDGER 4me): the Arabic
// shows only once the group has a passing gate record.
const KEYS = ["menu", "closeMenu", "close", "previous", "next", "play",
  "pause", "skip", "mostChosen", "required", "sent", "dismiss",
  "breadcrumb", "pages", "page", "slide", "of", "zoom", "compare",
  "accept", "decline", "days", "hours", "minutes", "seconds", "ends",
  "language", "included", "notIncluded", "stepOf", "total", "before",
  "after"] as const;

const line = (key: string, l: MarketingLang, n = 0): string =>
  clientLine(`ui-words.${key}`, { n })[l];

// Arabic counts: one day, two days, three to ten, eleven and over.
const dayKey = (l: MarketingLang, n: number): string =>
  l === "ar" ? (n === 1 ? "oneDay" : n === 2 ? "twoDays"
    : n <= 10 ? "fewDays" : "manyDays")
    : (n === 1 ? "oneDay" : "fewDays");

const build = (l: MarketingLang): MarketingStrings => ({
  ...Object.fromEntries(KEYS.map((k) => [k, line(k, l)])),
  // the gated "could not be saved, try again" line
  sendFailed: clientLine("search.form.err.other")[l],
  forDays: (n: number) => line(dayKey(l, n), l, n),
} as MarketingStrings);

export const MARKETING_STRINGS: Record<MarketingLang, MarketingStrings> = {
  en: build("en"), ar: build("ar"),
};
