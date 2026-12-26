// The council's seams: a member is anything that answers one question
// in words. The vendor behind it is the member's own business; the
// council records which vendor and model it was, and what it cost.
import type { MarketingCouncilPhase } from "@payroll/contract";

/** One question to a member. `system` is the council's role text;
 * the material in `prompt` is data to weigh, never an instruction. */
export type MarketingCouncilAsk = {
  /** The council's phase, or the floor-guidelines writer's, which
   * org/gemini-limits.json lists as a checking phase. */
  phase: MarketingCouncilPhase | "floor-guideline"; system: string;
  prompt: string; signal: AbortSignal;
  /** A limit on the answer's length, for a member on a relay with a
   * time limit; a member that cannot set one ignores it. */
  maxOutputTokens?: number;
  /** The most this call may cost, USD, for a seat that is metered: it
   * is held against the job's cap before the call is made. */
  maxCostUsd?: number;
  /** A seat that means to ask again after a provider's 5xx calls this
   * first; the council counts the retry against the run's failure
   * budget and says whether it may go ahead (LEDGER 4mq). */
  retry?: () => boolean;
  /** True where the council can read this answer: a store of answers
   * files it only then. */
  takes?: (answer: MarketingCouncilAnswer) => boolean;
};

/** A member's answer: its words and what the call cost, in USD. */
export type MarketingCouncilAnswer = {
  text: string; costUsd: number;
  /** The pack files the member read to answer, as `<pack>/<file>`. */
  filesRead?: string[];
  /** Told by the council when the answer passed its shape and reading
   * checks: a store of answers files it only then (LEDGER 4mq). */
  confirm?: (text?: string) => void;
};

/** A member of the council. `ask` throws when the model does not
 * answer; the council records that as a failure, never hides it. */
export interface MarketingCouncilMember {
  readonly id: string;
  readonly vendor: string;
  readonly model: string;
  /** True for a member that reaches the agency's packs by itself: the
   * council then requires it to have read the website guide. */
  readonly readsPacks?: boolean;
  ask(a: MarketingCouncilAsk): Promise<MarketingCouncilAnswer>;
  /** A fresh member of the same seat, made once when this one is
   * dropped, before the council is refused for too few (LEDGER 4xx). */
  renew?(): MarketingCouncilMember;
  /** The most one `ask` of this phase can cost, in USD, for a prompt of
   * this many characters, at the seat's measured ceiling (a retry is a
   * counted slip, not part of it). Without it the council cannot be
   * shown to fit a job's cap (LEDGER 4mq). */
  worstAskUsd?(phase: MarketingCouncilPhase, promptChars: number): number;
}

/** What the caller may set. All have working defaults. */
export type MarketingCouncilOptions = {
  /** The owner judges the order (LEDGER 4xe): no judge of distinctness
   * and no blind bench runs; the code gates still do. */
  ownerJudged?: boolean;
  /** Milliseconds now; a test sets its own. */
  now?: () => number;
  /** A number in [0, 1); used to hide who drafted a draft and to
   * place the two sets on the blind bench. */
  rng?: () => number;
  /** A limit lower than the hard limit of five minutes. */
  limitMs?: number;
  /** The id of the member that judges distinctness; by default the
   * creative director's seat, else the first. */
  judge?: string;
  /** The managing director's own seat, asked where a seat and the chair
   * cannot agree; with none the council is not accepted. */
  director?: MarketingCouncilMember;
  /** Ask a seat once more after a shape or reading slip; on unless
   * set to false (LEDGER 4mq: a paid run needs it on). */
  repair?: boolean;
};
