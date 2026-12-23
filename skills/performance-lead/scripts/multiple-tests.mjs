// Adjusts a family of p-values for many tests at once (M14).
// Holm-Bonferroni controls the chance of any false win; Benjamini-
// Hochberg controls the share of false wins among the wins.
// Usage: node multiple-tests.mjs 0.01 0.02 0.04 [--alpha 0.05]

import { pathToFileURL } from 'node:url';

export function adjust(pValues, alpha = 0.05) {
  const m = pValues.length;
  if (m === 0) return { m, holm: [], bh: [], error: 'no p-values' };
  if (pValues.some((p) => !(p >= 0 && p <= 1))) {
    return { m, holm: [], bh: [], error: 'p-values must be 0 to 1' };
  }
  const order = pValues.map((p, i) => [p, i]).sort((a, b) => a[0] - b[0]);
  const holm = new Array(m);
  const bh = new Array(m);
  let run = 0;
  order.forEach(([p, i], k) => {
    run = Math.max(run, Math.min(1, (m - k) * p));
    holm[i] = run;
  });
  let low = 1;
  for (let k = m - 1; k >= 0; k -= 1) {
    const [p, i] = order[k];
    low = Math.min(low, (p * m) / (k + 1));
    bh[i] = Math.min(1, low);
  }
  return {
    m,
    holm,
    bh,
    holmWins: holm.filter((p) => p <= alpha).length,
    bhWins: bh.filter((p) => p <= alpha).length,
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const args = process.argv.slice(2);
  const ai = args.indexOf('--alpha');
  const alpha = ai >= 0 ? Number(args.splice(ai, 2)[1]) : 0.05;
  const r = adjust(args.map(Number), alpha);
  console.log(JSON.stringify(r, null, 2));
}
