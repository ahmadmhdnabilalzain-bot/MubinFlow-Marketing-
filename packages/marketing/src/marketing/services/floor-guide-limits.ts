// The limits of the floor-guidelines run (LEDGER 4mq): the relay's time,
// the measured speed, the failure budget and the length an answer may
// have. See floor-guide-guard.ts for the plan these bound.
export const MARKETING_FLOOR_LIMITS = {
  /** The relay's time limit, and the margin kept from it. */
  relayMs: 100_000, marginMs: 20_000,
  /** Measured output rate, thinking tokens included. */
  tokensPerSecond: 150,
  /** Thinking allowed beside the answer (the limit "low"). */
  thinkingTokens: 3_000,
  /** One guideline as JSON, in tokens. */
  tokensPerGuideline: 110,
  /** A revision changes at most this many guidelines. */
  patchMax: 30,
  /** Failures the whole run may take, then it is held: any 5xx or
   * timeout, and any repair turn, counts one (LEDGER 4mq). */
  failureBudget: 2,
  /** An answer is limited to this many times what is expected. */
  limitFactor: 1.5,
  /** The checker, on Claude, may spend this much a call (its seat). */
  checkerCallUsd: 1,
} as const;
const L = MARKETING_FLOOR_LIMITS;

/** The limit on any answer: what ends in time at the measured rate. */
export const marketingFloorMaxOut = (): number => Math.floor(
  (L.relayMs - L.marginMs) / 1000 * L.tokensPerSecond);

/** What an answer of this many guidelines is expected to take, and the
 * limit it is given: 1.5 times that, never past what ends in time. */
export const floorExpectOut = (guidelines: number): number =>
  L.thinkingTokens + guidelines * L.tokensPerGuideline;
export const floorAnswerLimit = (expectOut: number): number => Math.min(
  marketingFloorMaxOut(), Math.ceil(expectOut * L.limitFactor));

