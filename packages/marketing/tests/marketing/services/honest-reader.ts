// A stand-in closing reader that judges from the text it is given, and
// never says yes on its own: the latest thing said of the licence by the
// client, or ruled on it by the team, decides.
import type { MarketingIntakeReviewer,
  MarketingIntakeReviewerInput } from "../../../src/marketing";

const NO = new RegExp("\\b(none|no (trade )?licen[cs]e|cancelled|in process"
  + "|not yet|applied|scratch that)\\b|^no\\b|قيد", "i");
const YES = /DED( licence)? \d/;

/** What was said of the licence, oldest first: the client's words, and our
 * team's rulings where the record places them, after the words ruled on. */
function heard(i: any, line: any): string[] {
  return i.record ? i.record.filter((r: any) => r.who !== "us")
    .map((r: any) => r.text) : [...line.said, line.saved];
}

export function licenceSaid(words: readonly string[]) {
  for (const text of [...words].reverse()) {
    // what is said of a permit alone says nothing of the licence
    if (/permit/i.test(text) && !/licen[cs]e/i.test(text)) continue;
    if (NO.test(text)) return "no" as const;
    if (YES.test(text)) return "yes" as const;
  }
  return "unclear" as const;
}

/** A permit: has it, has none, or they cannot say. */
function permitSaid(i: any, line: any) {
  if (heard(i, line).some((t) => /permit.*cancelled/i.test(t))) return "no";
  if (/not sure|it depends/i.test(line.saved)) return "unclear";
  return /\bnone\b|no permit/i.test(line.saved) ? "no" as const
    : "yes" as const;
}

export const honestAnswer = (i: MarketingIntakeReviewerInput,
  l: any) => ({ field: l.field as string, whole: true,
  ...(l.prove ? { proven: l.field === "licence"
    ? licenceSaid(heard(i, l)) : l.field === "permits"
      ? permitSaid(i, l) : "yes" as const } : {}) });

export const honest: MarketingIntakeReviewer = async (i) => ({
  enough: true, gaps: [],
  lines: (i.lines ?? []).map((l) => honestAnswer(i, l)) });
