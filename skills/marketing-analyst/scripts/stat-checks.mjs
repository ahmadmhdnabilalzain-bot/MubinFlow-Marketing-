#!/usr/bin/env node
// Statistics checks a senior analyst runs before trusting a number.
// usage: node stat-checks.mjs outliers|bh|n-prop|n-mean <json>
import { fileURLToPath } from 'node:url';

const sorted = (a) => [...a].sort((x, y) => x - y);

export function median(a) {
  if (!a.length) throw new Error('empty input');
  const s = sorted(a);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// Robust z-score: (x - median) / (1.4826 * MAD). Flags |z| > limit.
export function outliers(values, { limit = 3.5, log = false } = {}) {
  const v = log ? values.map((x) => Math.log(x)) : values;
  if (log && values.some((x) => x <= 0)) throw new Error('log needs > 0');
  const med = median(v);
  const mad = median(v.map((x) => Math.abs(x - med)));
  if (mad === 0) return { median: med, mad, flagged: [], note: 'MAD is 0' };
  const flagged = [];
  v.forEach((x, i) => {
    const z = (x - med) / (1.4826 * mad);
    if (Math.abs(z) > limit) flagged.push({ index: i, value: values[i], z });
  });
  return { median: med, mad, flagged };
}

// Benjamini-Hochberg adjusted p-values, returned in input order.
export function bh(p, q = 0.05) {
  const n = p.length;
  if (p.some((x) => x < 0 || x > 1)) throw new Error('p outside 0 to 1');
  const idx = p.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]);
  const adj = new Array(n);
  let run = 1;
  for (let k = n - 1; k >= 0; k--) {
    run = Math.min(run, (idx[k][0] * n) / (k + 1));
    adj[idx[k][1]] = run;
  }
  return { adjusted: adj, rejected: adj.map((a) => a <= q) };
}

const Z = { 0.05: 1.959964, 0.8: 0.841621, 0.9: 1.281552 };

// Sample per arm for a rate, two-sided alpha 0.05.
export function nProp(p, rel, power = 0.8) {
  if (!(p > 0 && p < 1) || !(rel > 0)) throw new Error('bad input');
  const p2 = p * (1 + rel);
  if (p2 >= 1) throw new Error('lifted rate reaches 1');
  const k = (Z[0.05] + Z[power]) ** 2;
  return Math.ceil((k * (p * (1 - p) + p2 * (1 - p2))) / (p2 - p) ** 2);
}

// Sample per arm for a mean, with coefficient of variation cv.
export function nMean(cv, rel, power = 0.8) {
  if (!(cv > 0) || !(rel > 0)) throw new Error('bad input');
  return Math.ceil((2 * (Z[0.05] + Z[power]) ** 2 * cv ** 2) / rel ** 2);
}

export function run(argv) {
  const [cmd, raw] = argv;
  const a = raw ? JSON.parse(raw) : {};
  if (cmd === 'outliers') return outliers(a.values, a);
  if (cmd === 'bh') return bh(a.p, a.q);
  if (cmd === 'n-prop') return { perArm: nProp(a.p, a.rel, a.power) };
  if (cmd === 'n-mean') return { perArm: nMean(a.cv, a.rel, a.power) };
  throw new Error('commands: outliers, bh, n-prop, n-mean');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    console.log(JSON.stringify(run(process.argv.slice(2)), null, 2));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
