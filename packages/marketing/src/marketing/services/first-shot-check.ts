// The free checks of the paid request that need only the signed plan:
// every need of the asset's kind is confirmed, the prompt is there, a
// seen or timed asset states its size, and a further attempt names its
// cause and its fix. A refusal names what is missing and costs nothing.
import {
  MarketingLessonRule, type MarketingWasteCause,
} from "@payroll/contract";
import {
  MARKETING_FIRST_SHOT_NEEDS_BY_KIND, type ShotSpec,
} from "./first-shot-types";

/** What is missing before the first paid call, or nothing. */
export function marketingShotMissing(s: ShotSpec): string[] {
  const needs = MARKETING_FIRST_SHOT_NEEDS_BY_KIND[s.kind];
  if (!needs) return [`a kind of asset this gate knows: ${s.kind}`];
  const out = needs.filter((n) => !s.confirmed.includes(n))
    .map((n) => `${n} confirmed in the signed plan`);
  if (s.prompt.trim() === "") out.push("a prompt");
  if (s.kind !== "voice" && (s.size ?? "").trim() === "") {
    out.push("a size or length stated in the plan");
  }
  return out;
}

/** The refusal's words for a list of missing things. */
export const marketingShotWords = (missing: string[]) =>
  `first-shot: nothing was sent; missing: ${missing.join("; ")}`;

export type Redo = { replaces: number; why: string;
  cause?: MarketingWasteCause | undefined; fix?: string | undefined };

/** Why a further paid attempt is refused, or nothing: it names the
 * cause and the fix, and the fix is a rule a lesson can carry. */
export function marketingSecondAttemptRefusal(r: Redo): string | null {
  if (r.cause === undefined || r.fix === undefined) {
    return "first-shot: a second paid attempt of the same item names its "
      + "cause and the fix (a rule that starts \"Do ...\"); nothing was "
      + "sent";
  }
  const rule = MarketingLessonRule.safeParse(r.fix);
  return rule.success ? null : `first-shot: the fix is not a lesson `
    + `rule: ${rule.error.issues[0]?.message ?? "invalid"}; nothing `
    + "was sent";
}
