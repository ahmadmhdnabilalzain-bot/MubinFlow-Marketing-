#!/usr/bin/env node
// Checks a test's numbers: sample ratio, Bayesian read, CUPED, Miller.
// usage: node check-experiment-stats.mjs srm 5150 4850 [--ratio 1,1]
//        node check-experiment-stats.mjs bayes convA nA convB nB
//        node check-experiment-stats.mjs miller T C N
import { fileURLToPath } from 'node:url';

function lgamma(x) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091,
    -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x, s = 1.000000000190015;
  const t = x + 5.5 - (x + 0.5) * Math.log(x + 5.5);
  for (const k of c) s += k / ++y;
  return -t + Math.log(2.5066282746310005 * s / x);
}

// Upper tail of chi-square: Q(df/2, chi/2) by series or fraction.
export function chiSqP(chi, df) {
  if (chi <= 0) return 1;
  const a = df / 2, x = chi / 2;
  if (x < a + 1) {
    let sum = 1 / a, term = sum;
    for (let n = 1; n < 500; n++) { term *= x / (a + n); sum += term; }
    return 1 - sum * Math.exp(-x + a * Math.log(x) - lgamma(a));
  }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
  for (let i = 1; i < 500; i++) {
    const an = -i * (i - a);
    b += 2; d = an * d + b; c = b + an / c; d = 1 / d; h *= d * c;
  }
  return Math.exp(-x + a * Math.log(x) - lgamma(a)) * h;
}

export function srm(counts, ratios = counts.map(() => 1)) {
  const n = counts.reduce((s, v) => s + v, 0);
  const tot = ratios.reduce((s, v) => s + v, 0);
  let chi = 0;
  counts.forEach((o, i) => {
    const e = n * ratios[i] / tot;
    chi += (o - e) ** 2 / e;
  });
  const p = chiSqP(chi, counts.length - 1);
  const verdict = p < 0.001 ? 'stop: do not read' :
    p < 0.01 ? 'flag: find cause, provisional' : 'carry on';
  return { n, chi, p, verdict };
}

function betaCdf(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const lb = lgamma(a + b) - lgamma(a) - lgamma(b);
  const f = Math.exp(lb + a * Math.log(x) + b * Math.log(1 - x));
  const cf = (x, a, b) => {
    let c = 1, d = 1 - (a + b) * x / (a + 1);
    d = 1 / (Math.abs(d) < 1e-30 ? 1e-30 : d);
    let h = d;
    for (let m = 1; m < 300; m++) {
      for (const e of [m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m)),
        -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1))]) {
        d = 1 + e * d; c = 1 + e / c;
        d = 1 / (Math.abs(d) < 1e-30 ? 1e-30 : d); h *= d * c;
      }
    }
    return h;
  };
  return x < (a + 1) / (a + b + 2) ? f * cf(x, a, b) / a
    : 1 - f * cf(1 - x, b, a) / b;
}

// Flat Beta(1,1) prior. Returns chance B beats A and expected losses.
export function bayes(cA, nA, cB, nB, steps = 4000) {
  const aA = cA + 1, bA = nA - cA + 1, aB = cB + 1, bB = nB - cB + 1;
  const lb = lgamma(aB + bB) - lgamma(aB) - lgamma(bB);
  const mA = aA / (aA + bA), mB = aB / (aB + bB);
  let win = 0, lossB = 0, lossA = 0;
  for (let i = 0; i < steps; i++) {
    const x = (i + 0.5) / steps;
    const w = Math.exp(lb + (aB - 1) * Math.log(x)
      + (bB - 1) * Math.log(1 - x)) / steps;
    win += w * betaCdf(x, aA, bA);
    lossB += w * Math.max(0, mA * (1 - betaCdf(x, aA + 1, bA))
      - x * (1 - betaCdf(x, aA, bA)));
  }
  // E[(B-A)+] = E[B-A] + E[(A-B)+], whichever arm is ahead.
  lossA = Math.max(0, mB - mA + lossB);
  return { pBbeatsA: win, lossChooseB: lossB, lossChooseA: lossA };
}

// Miller's one-sided rule: stop at T-C >= 2 sqrt(N), or T+C = N.
export function miller(T, C, N) {
  const bound = 2 * Math.sqrt(N), gap = T - C;
  if (gap >= bound) return { stop: true, result: 'treatment wins', bound };
  if (T + C >= N) return { stop: true, result: 'no winner', bound };
  return { stop: false, result: 'carry on', bound };
}

const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const vari = (a) => { const m = mean(a); return a.reduce(
  (s, v) => s + (v - m) ** 2, 0) / (a.length - 1); };

// rows: [{arm:'c'|'t', x: pre, y: post}]
export function cuped(rows) {
  const xs = rows.map((r) => r.x), ys = rows.map((r) => r.y);
  const mx = mean(xs), my = mean(ys);
  const cov = rows.reduce((s, r) => s + (r.x - mx) * (r.y - my), 0)
    / (rows.length - 1);
  const theta = vari(xs) === 0 ? 0 : cov / vari(xs);
  const adj = rows.map((r) => ({ arm: r.arm, y: r.y - theta * (r.x - mx) }));
  const grp = (k, f) => rows.map((r, i) => [r, i]).filter(
    ([r]) => r.arm === k).map(([r, i]) => f(r, i));
  const diff = (f) => mean(grp('t', f)) - mean(grp('c', f));
  const r2 = vari(xs) === 0 || vari(ys) === 0 ? 0
    : cov * cov / (vari(xs) * vari(ys));
  return { theta, rawDiff: diff((r) => r.y),
    adjDiff: diff((r, i) => adj[i].y), varianceLeft: 1 - r2 };
}

function main(a) {
  const n = a.slice(1).filter((v) => !v.startsWith('--')).map(Number);
  if (a[0] === 'srm') {
    const i = a.indexOf('--ratio');
    const ratio = i > 0 ? a[i + 1].split(',').map(Number) : undefined;
    console.log(JSON.stringify(srm(n.slice(0, ratio ? ratio.length : n.length),
      ratio)));
  } else if (a[0] === 'bayes') console.log(JSON.stringify(bayes(...n)));
  else if (a[0] === 'miller') console.log(JSON.stringify(miller(...n)));
  else { console.error('usage: srm|bayes|miller'); return 2; }
  return 0;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
