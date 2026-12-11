// Sequential testing with a mixture sequential probability ratio test
// (mSPRT, Johari et al.). The p-value and interval stay valid however
// often the test is looked at, so an early look cannot raise the
// false-win rate above alpha. The cost: a little power at the end.

export type Look = {
  /** Estimated difference (treatment minus control) at this look. */
  estimate: number;
  /** Standard error of that estimate at this look. */
  standardError: number;
};

export type SequentialState = {
  /** Always-valid p-value: the smallest seen so far, never rises. */
  pValue: number;
  /** Always-valid interval: the overlap of every interval so far. */
  interval: { low: number; high: number };
  decision: "stop-treatment-better" | "stop-control-better" | "continue";
  looks: number;
};

/**
 * `tau` is the spread of the effect you think plausible, in the metric's
 * own units; a good default is the standard error you expect at the
 * planned sample size. Smaller tau favours small effects, larger tau
 * favours big ones. It must be fixed before the test starts.
 */
export function sequentialLooks(
  looks: readonly Look[], tau: number, alpha = 0.05,
): SequentialState {
  if (!(tau > 0)) throw new RangeError("tau must be positive");
  let p = 1;
  let low = -Infinity;
  let high = Infinity;
  for (const look of looks) {
    const v = look.standardError ** 2;
    if (v === 0) continue;
    const t2 = tau * tau;
    const ratio = v / (v + t2);
    const logLambda = -0.5 * Math.log(ratio) +
      (t2 * look.estimate ** 2) / (2 * v * (v + t2));
    p = Math.min(p, Math.min(1, Math.exp(-logLambda)));
    const half = Math.sqrt(
      ((v * (v + t2)) / t2) * (-2 * Math.log(alpha) - Math.log(ratio)));
    low = Math.max(low, look.estimate - half);
    high = Math.min(high, look.estimate + half);
  }
  const decision = p < alpha
    ? (low > 0 ? "stop-treatment-better" : "stop-control-better")
    : "continue";
  return { pValue: p, interval: { low, high }, decision, looks: looks.length };
}
