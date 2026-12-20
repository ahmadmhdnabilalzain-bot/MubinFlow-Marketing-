// LEDGER 4ui: no cap stops a Claude call; each call logs its expected
// cost (estimateUsd) and its actual cost (costUsd), and a call that came
// in over its expectation by more than half is flagged, with the reasons
// worked out from the call's own usage. Nothing here refuses a call.
import { EXPECTED_OUT_TOKENS } from "./seat-cost.mjs";

/** A call is flagged when its actual cost is over this times its
 * expected cost (1.5: more than 50 percent over). */
export const FLAG_RATIO = 1.5;

const n = (v) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const k = (v) => Math.round(v).toLocaleString("en-GB");

/** The reasons a call cost more than expected, from its usage line.
 * `attempt` is how many calls of the same step came before it. */
function reasonsOf(l, attempt) {
  const u = l.units ?? {};
  const tin = n(u.tokensIn);
  const out = [];
  if (n(u.cacheWrite) > 0 && n(u.cacheWrite) >= tin / 2) {
    out.push(`cold cache write: ${k(u.cacheWrite)} of ${k(tin)} input `
      + "tokens were written to the cache, not read from it");
  }
  const outExpected = n(l.expectedTokensOut) || EXPECTED_OUT_TOKENS;
  if (n(u.tokensOut) > outExpected) {
    out.push(`output longer than expected: ${k(u.tokensOut)} tokens, `
      + `expected up to ${k(outExpected)}`);
  }
  if (n(l.expectedTokensIn) > 0 && tin > l.expectedTokensIn * FLAG_RATIO) {
    out.push(`larger prefix than the step's norm: ${k(tin)} input `
      + `tokens, expected about ${k(l.expectedTokensIn)}`);
  }
  if (attempt > 0) {
    out.push(`retry: attempt ${attempt + 1} of step ${l.step}, an earlier `
      + "call of the step was paid for already");
  }
  if (out.length === 0) {
    out.push("no single cause in the usage: input "
      + `${k(tin)}, output ${k(u.tokensOut)}, cache read `
      + `${k(u.cacheRead)}, cache write ${k(u.cacheWrite)} tokens`);
  }
  return out;
}

/** null when the call is within its expectation (or is not a Claude
 * call with a known cost); else { ratio, overUsd, reasons }. */
export function flagOf(l, attempt = 0) {
  if (l?.provider !== "anthropic") return null;
  const cost = l.costUsd;
  const exp = l.estimateUsd;
  if (typeof cost !== "number" || typeof exp !== "number" || exp <= 0) {
    return null;
  }
  if (cost <= exp * FLAG_RATIO + 1e-9) return null;
  return { ratio: Math.round((cost / exp) * 100) / 100,
    overUsd: Math.round((cost - exp) * 1e6) / 1e6,
    reasons: reasonsOf(l, attempt) };
}

/** The line with its `flag` field set when the call is over. */
export const withFlag = (l, attempt = 0) => {
  const f = flagOf(l, attempt);
  return f ? { ...l, flag: f } : l;
};
