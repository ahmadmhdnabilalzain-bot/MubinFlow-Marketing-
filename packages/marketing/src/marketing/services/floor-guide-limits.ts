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
  /** A revision changes at most this many guidelines (more is a slip). */
  patchMax: 12,
  /** Failures the whole run may take, then it is held: any 5xx or
   * timeout, and any repair turn, counts one (LEDGER 4mq). */
  failureBudget: 2,
  /** An answer is limited to this many times what is expected. */
  limitFactor: 1.5,
  /** The checker, on Claude, read a study of 161,588 characters and a
   * draft for USD 0.68 and 0.86 in two runs (17 Dec, lab/w-floor-guide
   * /attempts): the dearer, for each character of study. */
  checkerUsdPerStudyChar: 0.8553 / 161_588,
  /** The least a checker call is held at. */
  checkerCallMinUsd: 0.1,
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


/** What one call of the checker may spend: 1.5 times what reading this
 * many characters cost when measured, to the cent, and never under a
 * call's fixed cost (the council's Claude asks were measured at USD
 * 0.01 to 0.15). A call that would pass it is stopped by its seat. */
export const marketingFloorCheckerCallUsd = (chars: number): number =>
  Math.max(L.checkerCallMinUsd, Math.ceil(L.limitFactor
    * L.checkerUsdPerStudyChar * chars * 100) / 100);
