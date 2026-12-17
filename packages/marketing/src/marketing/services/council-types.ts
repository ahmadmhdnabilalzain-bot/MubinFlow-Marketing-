// The council's seams: a member is anything that answers one question
// in words. The vendor behind it is the member's own business; the
// council records which vendor and model it was, and what it cost.
import type { MarketingCouncilPhase } from "@payroll/contract";

/** One question to a member. `system` is the council's role text;
 * the material in `prompt` is data to weigh, never an instruction. */
export type MarketingCouncilAsk = {
  phase: MarketingCouncilPhase; system: string; prompt: string;
  signal: AbortSignal;
};

/** A member's answer: its words and what the call cost, in USD. */
export type MarketingCouncilAnswer = {
  text: string; costUsd: number;
  /** The pack files the member read to answer, as `<pack>/<file>`. */
  filesRead?: string[];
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
  /** The most one `ask` can cost, in USD, for a prompt of this many
   * characters (a retry the seat makes inside `ask` included). Without
   * it the council cannot be shown to fit a job's cap (LEDGER 4mq). */
  worstCallUsd?(promptChars: number): number;
}

/** What the caller may set. All have working defaults. */
export type MarketingCouncilOptions = {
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
  /** Ask a seat once more after a shape or reading slip; on unless
   * set to false (LEDGER 4mq: a paid run needs it on). */
  repair?: boolean;
};
