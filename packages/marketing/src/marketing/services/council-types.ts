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
};
