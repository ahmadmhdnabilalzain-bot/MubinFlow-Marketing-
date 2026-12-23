// The guards of result lessons (LEDGER 4wl): a lesson from results is
// refused, in words, when it rests on too little, names a trait that is
// not a plain label, contradicts an owner rule or a pack rule, or
// contradicts a lesson already approved for the client. A seasonal win
// is not refused: it is marked (see result-lessons-trait).
import type { MarketingLesson } from "@payroll/contract";
import {
  marketingLessonConflicts, marketingRuleRefusal,
} from "./lesson-match";
import type { TraitReading } from "./result-lessons-trait";

/** A pack rule or owner rule a trait may not contradict: the trait's
 * label matches, so no lesson may teach it. `why` quotes the rule. */
export type ResultForbidden = { dimension?: string; pattern: RegExp;
  why: string };

const COUNTRIES = "ksa|saudi|egypt|india|pakistan|qatar|kuwait|bahrain|"
  + "oman|uk|usa|thanksgiving|fourth-of-july";
/** Owner rules in force that a trait label can break. */
export const MARKETING_RESULT_OWNER_RULES: readonly ResultForbidden[] = [
  { pattern: new RegExp("(^|-)(compliant|compliance|certified|"
    + "certification|regulator|licensed)(-|$)"),
  why: "owner rule: no claim of compliance, certification or regulator "
    + "acceptance anywhere" },
  // "us" as a country, not as in "about-us"
  { pattern: new RegExp(`(^|-)(${COUNTRIES})(-|$)|^us(-|$)|`
    + "(^|-)(in|the)-us(-|$)"),
    why: "owner rule 4fq: UAE only; no other country's law, calendar, "
    + "regulator, market or dialect" },
];

const LABEL = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Why a trait may not be taught, or null. `rules` are the pack rules
 * the caller reads for the maker's role, added to the owner's. */
export function marketingResultTraitRefusal(r: TraitReading,
  rules: readonly ResultForbidden[] = []): string | null {
  if (!LABEL.test(r.value) || r.value.length > 30) {
    return `the ${r.dimension} "${r.value.slice(0, 30)}" is not a plain `
      + "lower-case label; a trait names a kind, never copy";
  }
  for (const f of [...MARKETING_RESULT_OWNER_RULES, ...rules]) {
    if ((!f.dimension || f.dimension === r.dimension)
      && f.pattern.test(r.value)) {
      return `it contradicts a rule: ${f.why}`;
    }
  }
  return null;
}

/** Why the rule text may not be filed, or null: the existing rule
 * refusal, then a contradiction with an approved lesson of the client
 * (one "Do", one "Do not", on the same words). */
export function marketingResultRuleRefusal(rule: string, client: string,
  own: readonly MarketingLesson[], candidate: MarketingLesson):
  string | null {
  const why = marketingRuleRefusal(rule, client);
  if (why) return why;
  const live = own.filter((l) => l.status === "approved"
    && l.id !== candidate.id);
  const clash = marketingLessonConflicts([...live, candidate])
    .get(candidate.id);
  return clash && clash.length > 0
    ? "it contradicts a lesson already approved for this client; retire "
      + "that one first" : null;
}
