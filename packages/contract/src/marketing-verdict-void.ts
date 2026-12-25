// The void of old verdicts (LEDGER 4op): the owner ruled that every
// judging score made before the cut is invalid. A verdict counts only
// if it carries a date (`at`) on or after the cut; an undated verdict
// does not count. The cut is org/verdict-void.json. Same rule as
// tools/lib/verdict-void.mjs; a test holds the two together.
import voidCut from "../../../org/verdict-void.json";

/** The cut: verdicts made before it do not count. */
export const MARKETING_VERDICT_VOID_BEFORE: string = voidCut.before;
const BEFORE_MS = Date.parse(voidCut.before);

/** Whether a verdict counts: it carries a date on or after the cut. */
export const marketingVerdictCounts = (v: { at?: unknown;
  outcome?: unknown; talk?: { state?: string } | undefined }
  | null | undefined): boolean => {
  // a pass whose judge's talk with the maker is open does not count
  if (v?.talk !== undefined && v.talk.state !== "confirmed"
    && (v.outcome === "pass" || v.outcome === "win")) return false;
  const t = typeof v?.at === "string" ? Date.parse(v.at) : NaN;
  return Number.isFinite(t) && t >= BEFORE_MS;
};
