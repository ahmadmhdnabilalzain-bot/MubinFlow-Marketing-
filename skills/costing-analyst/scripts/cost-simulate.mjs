// Cost range tools: three-point totals, a seeded Monte Carlo of a
// cost sheet, contingency at a chosen percentile, learning-curve unit
// cost and a run-log anomaly flag. No dependencies.
// Usage: node cost-simulate.mjs sheet.json  (see library/m5/cost-simulation.md)
import fs from 'node:fs';

export function pert(low, likely, high) {
  const mean = (low + 4 * likely + high) / 6;
  const sd = (high - low) / 6;
  return { mean, sd };
}

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function triangular(u, low, likely, high) {
  if (high === low) return low;
  const c = (likely - low) / (high - low);
  if (u < c) return low + Math.sqrt(u * (high - low) * (likely - low));
  return high - Math.sqrt((1 - u) * (high - low) * (high - likely));
}

export function percentile(sorted, p) {
  const i = Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1);
  return sorted[Math.max(0, i)];
}

export function simulate(lines, opts = {}) {
  const { runs = 10000, seed = 1, p = 0.8 } = opts;
  const bad = lines.find((l) => !(l.low <= l.likely && l.likely <= l.high));
  if (bad) throw new Error(`line "${bad.name}": need low <= likely <= high`);
  const next = rng(seed);
  const totals = [];
  for (let i = 0; i < runs; i++) {
    let t = 0;
    for (const l of lines) t += triangular(next(), l.low, l.likely, l.high);
    totals.push(t);
  }
  totals.sort((x, y) => x - y);
  const base = lines.reduce((s, l) => s + l.likely, 0);
  const pp = percentile(totals, p);
  return { base, p50: percentile(totals, 0.5), pAt: pp,
    contingency: Math.max(0, pp - base),
    contingencyPct: base ? Math.max(0, pp - base) / base : 0 };
}

// Rebuild a cost sheet: lines [{name, qty, unitUsd}] -> USD, AED, price.
// Sum in USD to the cent, convert once, x multiple, round up to AED 10.
export function rebuildSheet(lines, peg = 3.6725, multiple = 5) {
  const usd = Math.round(lines.reduce((s, l) => {
    if (!(l.qty >= 0) || !(l.unitUsd >= 0)) {
      throw new Error(`line "${l.name}": need qty and unitUsd >= 0`);
    }
    return s + l.qty * l.unitUsd;
  }, 0) * 100) / 100;
  const aed = Math.round(usd * peg * 100) / 100;
  const price = Math.ceil(Math.round(aed * multiple * 100) / 100 / 10) * 10;
  return { usd, aed, price };
}

// Wright's law: cost of unit n when each doubling cuts cost to `rate`.
export function unitCost(first, rate, n) {
  if (n < 1 || rate <= 0 || rate > 1) throw new Error('bad curve input');
  return first * Math.pow(n, Math.log2(rate));
}

export function flagAnomalies(series, k = 3.5) {
  const s = [...series].sort((a, b) => a - b);
  const med = percentile(s, 0.5);
  const dev = series.map((x) => Math.abs(x - med)).sort((a, b) => a - b);
  const mad = percentile(dev, 0.5);
  if (mad === 0) {
    return series.map((x, i) => ({ i, x })).filter((o) => o.x !== med);
  }
  return series.map((x, i) => ({ i, x, z: 0.6745 * (x - med) / mad }))
    .filter((o) => Math.abs(o.z) > k);
}

if (process.argv[1] && process.argv[1].endsWith('cost-simulate.mjs')
  && process.argv[2]) {
  const sheet = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  console.log(JSON.stringify(simulate(sheet.lines, sheet), null, 2));
}
