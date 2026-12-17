// The limits of the floor-guidelines run (LEDGER 4mq): a call's time,
// the measured speed, the failure budget and the length an answer may
// have. See floor-guide-guard.ts for the plan these bound.
export const MARKETING_FLOOR_LIMITS = {
  /** The time one call is given (Claude seats, LEDGER 4mu), and the
   * margin kept from it. The relay's 100 s cut no longer applies. */
  callMs: 200_000, marginMs: 20_000,
  /** Measured output rate, thinking tokens included. */
  tokensPerSecond: 150,
  /** Thinking allowed beside the answer (the limit "low"). */
  thinkingTokens: 3_000,
  /** One guideline as JSON, in tokens. */
  tokensPerGuideline: 110,
  /** A revision changes at most this many guidelines (more is a slip).
   * A check refuses a hundred guidelines in the first round and a fix
   * of twelve a round never caught up (run 8, 17 Dec): this many still
   * end in time (expected answer 14,000 tokens; the most that ends in
   * time is 27,000). */
  patchMax: 100,
  /** Failures the whole run may take, then it is held: any 5xx or
   * timeout, and any repair turn, counts one (LEDGER 4mq). */
  failureBudget: 2,
  /** An answer is limited to this many times what is expected. */
  limitFactor: 1.5,
  /** The checker read a study of 161,588 characters and a draft for
   * USD 0.68 and 0.86 in two runs on Sonnet (17 Dec, lab/w-floor-guide
   * /attempts): the dearer, for each character of study. The checker is
   * now Opus (LEDGER 4mu), at twice Sonnet's price (4 and 20 against 2
   * and 10 USD a million tokens): so twice that. */
  checkerUsdPerStudyChar: 2 * 0.8553 / 161_588,
  /** The least a checker call is held at. */
  checkerCallMinUsd: 0.1,
} as const;
/** A draft that fails the gates (a made-up site, a count over its
 * limit) is fixed this many times, apart from the rounds back. */
export const MARKETING_FLOOR_GATE_FIXES_MAX = 2;
const L = MARKETING_FLOOR_LIMITS;

/** The limit on any answer: what ends in time at the measured rate. */
export const marketingFloorMaxOut = (): number => Math.floor(
  (L.callMs - L.marginMs) / 1000 * L.tokensPerSecond);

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
