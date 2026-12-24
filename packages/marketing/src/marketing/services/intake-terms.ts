// What each service really does with a client's conditions and dates
// (LEDGER 4ry, 4qr, 4qs, 4xa, 4xb, 5ba, 5ca). The chat agent and the
// watch read the same lines, so nothing is agreed that is not kept.
import type { MarketingIntakeService } from "@payroll/contract";

export const MARKETING_NO_DATE = "I cannot promise a date yet.";

const ALL = ["The client pays in full before work starts. There is no "
  + "refund, no part payment and no discount.",
"No price is set in the talk; it is shown before anything is paid."];

const PREVIEW = "Each finished piece is sent as a preview: not answered "
  + "in 48 hours it counts as approved (never for a regulated "
  + "business), with one free round of changes.";

const NO_DATE = `There is no set delivery date. Asked when, say at once: `
  + `"${MARKETING_NO_DATE}"`;

const ROUNDS = "Two rounds of changes are included, no more.";

const OF: Partial<Record<MarketingIntakeService, string[]>> = {
  "organic-social": [
    "A month is one of two packages, 16 pieces or 30 pieces: still "
      + "pictures, carousels and short videos.",
    "After payment the client gets the month plan and every video "
      + "script, with 2 UAE working days to approve or edit them; a "
      + "script not answered by then counts as approved.",
    "Pictures and carousels are made at once, with no script to approve.",
    PREVIEW,
    "The first post goes out 5 UAE working days after payment at the "
      + "earliest. No other date is set."],
  website: [ROUNDS, NO_DATE],
  "logo-identity": [ROUNDS, NO_DATE],
  "search-optimisation": [NO_DATE],
  "paid-social": [PREVIEW, NO_DATE],
};

export const marketingServiceTerms = (s: MarketingIntakeService):
string[] => [...ALL, ...(OF[s] ?? [NO_DATE])];

const COUNT = "\\d+|a|one|two|three|four|five|six|seven|ten|a few";
const WHEN = `(?:(?:in|within)\\s+(?:${COUNT})(?:\\s+uae)?(?:\\s+working|`
  + "\\s+business)?\\s+(?:day|week|month)s?|by\\s+(?:next\\s+\\w+day|"
  + "\\d{1,2}\\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\\w*|"
  + "(?:mon|tues|wednes|thurs|fri|satur|sun)day))";
/** A sentence in which we say work will be done by a time. */
const PROMISE = new RegExp("\\b(?:we|i|it|they|your\\s+[a-z ]{1,30}?)"
  + `(?:'ll|\\s+will|\\s+can|\\s+shall)\\b[^.?!\\n]{0,60}?\\b${WHEN}`, "i");
const NOT = /\b(cannot|can't|not|won't|no)\b/i;
const SET = /\b(5|five|2|two)(\s+uae)?\s+working\s+days\b/i;

/** Why a reply says a date the owner never set; null when it does not. */
export function marketingDateFault(say: string,
  service: MarketingIntakeService): string | null {
  const bad = say.split(/(?<=[.!?])\s+|\n/).find((s) => !s.endsWith("?")
    && PROMISE.test(s) && !NOT.test(s)
    && !(service === "organic-social" && SET.test(s)));
  if (bad === undefined) return null;
  return service === "organic-social"
    ? `"${bad}" names a date that is not set: say only 2 UAE working days `
      + "to approve scripts, and the first post 5 after payment at the "
      + "earliest"
    : `"${bad}" promises a date nobody set: say "${MARKETING_NO_DATE}"`;
}
