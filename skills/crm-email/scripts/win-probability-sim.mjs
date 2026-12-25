#!/usr/bin/env node
// Win probability of an email A/B test and how often a ">90 per cent"
// rule fires. Flat Beta(1,1) prior, seeded so a run can be repeated.
// Run: node win-probability-sim.mjs 20 1000 28 1000   (clicks, sent, A then B)
//      node win-probability-sim.mjs --aa 0.02 500     (false-call rate)
import { fileURLToPath } from 'node:url';

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normal(r) {
  return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
}

function gamma(shape, r) {
  // Marsaglia and Tsang; shape here is always at least 1
  const d = shape - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;;) {
    const x = normal(r);
    const v = (1 + c * x) ** 3;
    if (v > 0 && Math.log(1 - r()) < 0.5 * x * x + d - d * v +
      d * Math.log(v)) return d * v;
  }
}

function beta(a, b, r) {
  const x = gamma(a, r);
  return x / (x + gamma(b, r));
}

export function winProbability(xa, na, xb, nb, draws = 4000, r = rng(1)) {
  let wins = 0;
  for (let i = 0; i < draws; i++) {
    if (beta(1 + xb, 1 + nb - xb, r) > beta(1 + xa, 1 + na - xa, r)) wins++;
  }
  return wins / draws;
}

function binom(n, p, r) {
  let x = 0;
  for (let i = 0; i < n; i++) if (r() < p) x++;
  return x;
}

// Share of tests with no true difference that one arm still "wins" at
// more than 90 per cent (either arm may win, so both tails count).
export function falseCallRate(p, n, trials = 200, seed = 7) {
  const r = rng(seed);
  let hits = 0;
  for (let t = 0; t < trials; t++) {
    const w = winProbability(binom(n, p, r), n, binom(n, p, r), n, 400, r);
    if (w > 0.9 || w < 0.1) hits++;
  }
  return hits / trials;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  if (a[0] === '--aa') {
    const rate = falseCallRate(Number(a[1]), Number(a[2]));
    console.log(`false-call rate ${(rate * 100).toFixed(1)} per cent`);
  } else {
    const [xa, na, xb, nb] = a.map(Number);
    const w = winProbability(xa, na, xb, nb);
    console.log(`P(B beats A) = ${(w * 100).toFixed(1)} per cent`);
  }
}
