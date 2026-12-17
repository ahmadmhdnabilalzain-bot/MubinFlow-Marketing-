// Seed noise in a judge is about 0.3 a run: a screen is judged several
// times and the median is kept (round 4).
const med = (xs) => {
  const v = xs.filter((x) => typeof x === 'number').sort((p, q) => p - q);
  if (v.length === 0) return null;
  const m = v.length >> 1;
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
};

/** The run whose overall is the median (the lower middle for an even
 * count), so a kept verdict is always one real verdict. */
export function medianRun(runs) {
  const order = [...runs].sort((x, y) => x.oursOverall - y.oursOverall);
  return order[(order.length - 1) >> 1];
}

/** The median of ours, per criterion and aspect, over the runs. */
export function medianCriteria(runs) {
  const keys = new Set(runs.flatMap((r) => Object.keys(r.ours ?? {})));
  const ours = Object.fromEntries([...keys].map((k) => [k,
    med(runs.map((r) => r.ours?.[k]))]));
  const best = Object.fromEntries([...keys].map((k) => [k,
    med(runs.map((r) => r.summary?.best?.[k] ?? null))]));
  return { overall: med(runs.map((r) => r.oursOverall)), ours,
    summaryOurs: Object.fromEntries(['aesthetics', 'usability',
      'originality'].map((k) => [k, med(runs.map(
      (r) => r.summary?.ours?.[k]))])),
    summaryBest: Object.fromEntries(['aesthetics', 'usability',
      'originality'].map((k) => [k, med(runs.map(
      (r) => r.summary?.best?.[k]))])), best };
}
