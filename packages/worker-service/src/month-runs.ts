// How many agent runs a whole social month needs, so the bounds that
// count runs (the orchestrator's `maxRuns` for one client and period,
// and the day's limit in the service settings) are set from the work,
// not guessed (W-CAPACITY round 2). A month is made in its first 24
// hours (LEDGER 4wm), so the day's limit must hold all of it.
//
// Per piece, the most the code asks for (social-order-make.ts
// `vetted`): the make, the senior seat's check up to three times, a
// repair after each of the first two refusals; then the client's two
// revision rounds (4qr), each a revise and a check. The orchestrator
// tries a failed run once more (`retries`); a tenth of runs are
// assumed to fail. The set-up of a month: three set-up runs, the
// calendar, the brief and the hashtag pass, with margin.

export const MONTH_RUNS = {
  setup: 10, make: 1, checks: 3, repairs: 2, revisionRounds: 2,
  perRevision: 2, failedShare: 0.1, headroom: 1.2, step: 50,
} as const;

/** Package 2 pieces a month (org/packages.json, LEDGER 5dj). */
export const PACKAGE_2_PIECES = 24;

/** Runs for one piece when everything that can be asked is asked. */
export const worstPerPiece = (m = MONTH_RUNS): number => m.make
  + m.checks + m.repairs + m.revisionRounds * m.perRevision;

/** Runs of a month in the worst case, before retries. */
export const worstRuns = (pieces: number, m = MONTH_RUNS): number =>
  m.setup + pieces * worstPerPiece(m);

/** The bound to set: the worst case, a retry for the share that
 * fails, and headroom, in whole steps of 50. */
export function maxRunsFor(pieces: number, m = MONTH_RUNS): number {
  const need = worstRuns(pieces, m) * (1 + m.failedShare) * m.headroom;
  return Math.ceil(need / m.step) * m.step;
}

/** What a month usually takes: a piece is made and checked once, a
 * share is returned once (a repair and a check), a share is revised
 * once. For the report, not for a bound. */
export function expectedRuns(pieces: number, returned = 0.3,
  revised = 0.3, m = MONTH_RUNS): number {
  const each = m.make + 1 + returned * 2 + revised * m.perRevision;
  return Math.round(m.setup + pieces * each);
}

/** The bound for the largest month (package 2). */
export const MONTH_MAX_RUNS = maxRunsFor(PACKAGE_2_PIECES);
