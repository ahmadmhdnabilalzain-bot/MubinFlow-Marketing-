// The void of old verdicts (LEDGER 4op): the owner ruled that every
// judging score made before the cut is invalid. A verdict counts only
// if it carries a date (`at`) on or after the cut; an undated verdict
// does not count. The cut is org/verdict-void.json. Same rule as
// tools/lib/verdict-void.mjs; a test holds the two together.
import voidCut from "../../../org/verdict-void.json";
import type { MarketingConsult } from "./marketing-consult";

/** The cut: verdicts made before it do not count. */
export const MARKETING_VERDICT_VOID_BEFORE: string = voidCut.before;
const BEFORE_MS = Date.parse(voidCut.before);

/** Whether a verdict counts: it carries a date on or after the cut. */
export const marketingVerdictCounts = (v: { at?: unknown;
  outcome?: unknown; talk?: { state?: string; stands?: boolean | undefined;
    acted?: MarketingConsult["acted"] } | undefined }
  | null | undefined): boolean => {
  // a pass does not count while its judge's talk with the maker is open,
  // or ruled and not acted on
  const t0 = v?.talk;
  if (t0 !== undefined && (t0.state !== "confirmed"
    || (t0.stands === false && !t0.acted))
    && (v?.outcome === "pass" || v?.outcome === "win")) return false;
  const t = typeof v?.at === "string" ? Date.parse(v.at) : NaN;
  return Number.isFinite(t) && t >= BEFORE_MS;
};
