// The judge's loop (LEDGER 4oi): a piece the judge sends back goes back
// to the agent that made it, with the verdict's reasons in its next
// input, and is judged again with the next round number. At the round
// limit the piece is held for the operator with every round's verdict.
// The rule of the round is the contract's own (marketingFloorOutcome,
// MARKETING_FLOOR_ROUNDS_MAX); nothing here scores or decides a pass.
import {
  MARKETING_FLOOR_ROUNDS_MAX, marketingFloorOutcome,
} from "@payroll/contract";
import type { MarketingStep } from "@payroll/engine/marketing";
import { marketingTodoOf } from "./orchestrator-todo";

/** A picture's answer to "does it show the business?" (LEDGER 4og). */
export type MarketingFitRow = { file: string; fits: boolean;
  reason: string };

/** What the loop reads of a verdict of any of the judges: the floor's
 * (outcome, falls), the visual floor's (aspectFalls) and the creative
 * director's (pass, critique, math, three notes). A field a judge does
 * not give is left out. */
export type MarketingLoopVerdict = {
  /** "pass" passes; the floor's own words for the rest. */
  outcome?: string; pass?: boolean; round?: number;
  falls?: readonly { criterion: string; ours: number; floor: number }[];
  aspectFalls?: readonly { aspect: string; ours: number;
    floor: number }[];
  guidelines?: readonly { id: string; met: boolean; note?: string }[];
  reskin?: readonly { url: string; reason: string }[];
  /** The floor's notes, or the creative director's three. */
  notes?: readonly string[] | { concept?: string; copy?: string;
    art?: string };
  /** The creative director's critique of each aspect, with its score. */
  critique?: readonly { aspect: string; score: number | null;
    critique: string }[];
  math?: { deductions?: readonly { id: string; points: number;
    why: string }[]; hardFails?: readonly string[] };
  /** Notes of the creative director, in a list, where a judge gives
   * them so. */
  cdNotes?: readonly string[];
};

/** An aspect scored below this has its critique handed back. */
const WEAK = 7;

export type MarketingJudged = { verdict: MarketingLoopVerdict;
  fit?: readonly MarketingFitRow[] };

/** One round: what was judged, the reasons and what the rule says. */
export type MarketingJudgeRound = { round: number;
  verdict: MarketingLoopVerdict; fit: readonly MarketingFitRow[];
  reasons: string[]; outcome: "pass" | "back" | "held" };

export type MarketingJudgeLoopResult =
  | { status: "pass"; rounds: MarketingJudgeRound[] }
  | { status: "held"; rounds: MarketingJudgeRound[] }
  | { status: "failed"; rounds: MarketingJudgeRound[]; why: string };

export type MarketingJudgeLoopDeps = {
  /** Judges the piece as it stands now, for this round. The round is
   * always given: a verdict is filed under it. */
  judge: (i: { round: number }) => Promise<MarketingJudged>;
  /** Hands the reasons to the maker and has it make the piece again;
   * `reasons` are the verdict's rows, to be quoted as data. Returns
   * false when the maker could not remake it. */
  remake: (i: { round: number; reasons: string[] }) => Promise<boolean>;
};

const LINE = 140;
const MAX_LINES = 10;
const cut = (s: string) => s.replace(/\s+/g, " ").trim().slice(0, LINE);

/** Every reason the judge gave, most important first: each aspect that
 * fell short (ours and the floor), the picture-fit failures, each
 * guideline not met, each re-skin, the notes and the creative
 * director's notes. A verdict that did not pass and names none says so;
 * it is never sent back silent. */
export function marketingBackReasons(v: MarketingLoopVerdict,
  fit: readonly MarketingFitRow[] = []): string[] {
  const list = Array.isArray(v.notes);
  const own = list ? v.notes as readonly string[] : [];
  const three = !list && v.notes !== undefined
    ? v.notes as { concept?: string; copy?: string; art?: string } : {};
  const cd = [...(v.cdNotes ?? []), three.concept, three.copy, three.art]
    .filter((n): n is string => typeof n === "string");
  const out = [
    ...(v.math?.hardFails ?? []),
    ...(v.falls ?? []).map((f) => `${f.criterion}: ours ${f.ours}, `
      + `floor ${f.floor}`),
    ...(v.aspectFalls ?? []).map((f) => `${f.aspect}: ours ${f.ours}, `
      + `floor ${f.floor}`),
    ...fit.filter((r) => !r.fits).map((r) => `picture does not show the `
      + `business (${r.file}): ${r.reason}`),
    ...(v.math?.deductions ?? []).map((d) => `deduction ${d.id} `
      + `-${d.points}: ${d.why}`),
    ...(v.critique ?? []).filter((c) => c.score !== null
      && c.score < WEAK).map((c) => `${c.aspect} ${c.score}/10: `
      + c.critique),
    ...(v.guidelines ?? []).filter((g) => !g.met).map((g) =>
      `guideline ${g.id} not met${g.note ? `: ${g.note}` : ""}`),
    ...(v.reskin ?? []).map((r) => `re-skin of ${r.url}: ${r.reason}`),
    ...own, ...cd.map((n) => `creative director: ${n}`)].map(cut);
  return out.length === 0 && !marketingVerdictPasses(v, fit)
    ? ["the judge did not pass it and named no reason"] : out;
}

/** Whether a verdict, with its picture-fit rows, is a pass. */
export const marketingVerdictPasses = (v: MarketingLoopVerdict,
  fit: readonly MarketingFitRow[] = []): boolean =>
  (v.outcome === undefined ? v.pass === true : v.outcome === "pass")
  && fit.every((r) => r.fits);

/** The task's words for the maker's next run: the revision, with the
 * reasons quoted as the reviewers' words are (orchestrator-todo). */
export function marketingBackTodo(s: MarketingStep, reasons: string[]):
  string {
  const shown = reasons.slice(0, MAX_LINES);
  const more = reasons.length - shown.length;
  const notes = more > 0 ? [...shown, `and ${more} more`] : shown;
  return marketingTodoOf({ ...s, kind: "submit" }, [], { status:
    "changes-requested", by: [], notes }, "");
}

async function judgeRound(deps: MarketingJudgeLoopDeps, round: number):
  Promise<MarketingJudged> {
  if (!Number.isInteger(round) || round < 1
    || round > MARKETING_FLOOR_ROUNDS_MAX) {
    throw new Error(`judge loop: round ${round} is not 1 to `
      + `${MARKETING_FLOOR_ROUNDS_MAX}`);
  }
  const got = await deps.judge({ round });
  if (got.verdict.round !== undefined && got.verdict.round !== round) {
    throw new Error(`judge loop: asked round ${round}, the verdict is of `
      + `round ${got.verdict.round}`);
  }
  return got;
}

/** Runs judge, remake, judge, up to the round limit. The piece must
 * already be made (round 1 is the maker's own run). */
export async function marketingJudgeLoop(deps: MarketingJudgeLoopDeps):
  Promise<MarketingJudgeLoopResult> {
  const rounds: MarketingJudgeRound[] = [];
  for (let round = 1; round <= MARKETING_FLOOR_ROUNDS_MAX; round += 1) {
    const { verdict, fit = [] } = await judgeRound(deps, round);
    const reasons = marketingBackReasons(verdict, fit);
    const ok = marketingVerdictPasses(verdict, fit);
    const outcome = marketingFloorOutcome(ok ? [] : reasons, round);
    rounds.push({ round, verdict, fit, reasons, outcome });
    if (outcome === "pass") return { status: "pass", rounds };
    if (outcome === "held") return { status: "held", rounds };
    if (!await deps.remake({ round: round + 1, reasons })) {
      return { status: "failed", rounds, why: "the maker could not "
        + `remake the piece for round ${round + 1}` };
    }
  }
  return { status: "held", rounds };
}
