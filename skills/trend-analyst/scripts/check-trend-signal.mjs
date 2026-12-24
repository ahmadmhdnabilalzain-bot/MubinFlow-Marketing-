// Reads a daily series the way a senior analyst would: a moving
// baseline, a z-score of the last week, an EWMA with control limits
// and a CUSUM. It refuses a verdict on a tiny or short series.
// Method: NIST e-Handbook 6.3.2.3, 6.3.2.4 and 6.4.3.1 [S9800-S9802].
import { readFileSync } from "node:fs";
import { pathToFileURL } from 'node:url';

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const sd = (a) => {
  const m = mean(a);
  return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) /
    Math.max(a.length - 1, 1));
};

export function analyseSeries(values, opt = {}) {
  const { lambda = 0.3, k = 3, recent = 7, baseline = 28,
    floor = 5, minPoints = 21, sdFloor = 1, secondSource = false } = opt;
  const v = values.map(Number).filter((x) => Number.isFinite(x));
  if (v.length < minPoints) {
    return { verdict: "insufficient", reason:
      `${v.length} points, need ${minPoints}` };
  }
  const base = v.slice(0, -recent).slice(-baseline);
  const last = v.slice(-recent);
  const m = mean(base);
  if (m < floor) {
    return { verdict: "tiny-base", reason:
      `baseline mean ${m.toFixed(1)} is under the floor ${floor}` };
  }
  const s = Math.max(sd(base), sdFloor);
  const z = (mean(last) - m) / (s / Math.sqrt(recent));
  let e = m;
  for (const y of last) e = lambda * y + (1 - lambda) * e;
  const limit = m + k * s * Math.sqrt(lambda / (2 - lambda));
  let cusum = 0;
  for (const y of last) cusum = Math.max(0, cusum + (y - m - 0.5 * s));
  const ratio = mean(last) / m;
  let verdict = "noise";
  // org/settled: rising is 2.0 with a second kind of source agreeing;
  // from 1.25 with z of 3 it is an early sign, never sold as rising
  if (e > limit && z >= 3 && ratio >= 2 && secondSource === true) {
    verdict = "rising";
  } else if (z >= 3 && ratio >= 1.25) verdict = "early-sign";
  else if (e > limit || cusum > 4 * s) verdict = "watch";
  return { verdict, baselineMean: +m.toFixed(2), z: +z.toFixed(2),
    ewma: +e.toFixed(2), limit: +limit.toFixed(2),
    cusum: +cusum.toFixed(2), ratio: +ratio.toFixed(2) };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const file = process.argv[2];
  if (!file) {
    console.error("usage: check-trend-signal.mjs series.json");
    process.exit(2);
  }
  const j = JSON.parse(readFileSync(file, "utf8"));
  const r = analyseSeries(Array.isArray(j) ? j : j.series, j.options);
  console.log(JSON.stringify(r));
  process.exit(["rising", "early-sign", "watch"].includes(r.verdict)
    ? 0 : 1);
}
