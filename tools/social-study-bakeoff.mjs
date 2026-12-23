// The measure of the claim check (LEDGER 4um, 4ox): given two Gemini
// sheets of one reel and the truth read by hand from the film, how
// many true claims are kept, how many false ones get through, and how
// many true ones are only marked unverified. Pure; the live inputs are
// filed under docs/verification/social-study/.
import { agree } from './social-study-agree.mjs';

/** Scores a check: `truth` and `falseClaims` are normalised strings
 * (the same form `agree` returns). */
export function scoreCheck(a, b, embed, truth, falseClaims) {
  const v = agree(a, b, embed);
  const has = (list, x) => list.some((c) => c.includes(x));
  return { keptTrue: truth.filter((t) => has(v.kept, t)).length,
    unverifiedTrue: truth.filter((t) => has(v.unverified, t)).length,
    falseKept: falseClaims.filter((f) => has(v.kept, f)).length,
    falseFlagged: falseClaims.filter((f) => has(v.unverified, f)).length,
    kept: v.kept.length, unverified: v.unverified.length };
}

/** Public rates used only where a service reports no cost (fal gives
 * none): dollars per million tokens for Gemini 2.5 Flash. */
export const GEMINI_RATE = { inUsd: 0.3, outUsd: 2.5 };
export const tokens = (text) => Math.ceil(text.length / 3.5);

export function estimateGemini(inputTokens, text) {
  return (inputTokens * GEMINI_RATE.inUsd + tokens(text)
    * GEMINI_RATE.outUsd) / 1e6;
}
