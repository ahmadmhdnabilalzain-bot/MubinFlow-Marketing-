#!/usr/bin/env node
// Daily alert rules for one campaign: pace, no results, cost spike,
// tracking break, delivery drop. Input is a JSON file:
// {"platform":"google","dailyBudget":200,
//  "today":{"spend":410,"clicks":150,"conversions":0},
//  "history":[{"spend":190,"clicks":140,"conversions":9}, ...]}
// Run: node alert-check.mjs input.json   (exit 1 when any ALERT)
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

// Daily overdelivery caps: Google up to 2x the average daily budget,
// Meta up to 1.75x (75 per cent over). See sources S1 and S2.
export const CAPS = { google: 2, meta: 1.75 };

export const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  if (s.length === 0) return NaN;
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

// Modified z-score from median and MAD; when MAD is 0 the mean absolute
// deviation stands in so a flat history does not divide by zero.
export function modifiedZ(history, x) {
  const med = median(history);
  const mad = median(history.map((v) => Math.abs(v - med)));
  if (mad > 0) return (0.6745 * (x - med)) / mad;
  const meanAd = history.reduce((a, v) => a + Math.abs(v - med), 0)
    / history.length;
  if (meanAd > 0) return (x - med) / (1.2533 * meanAd);
  return x === med ? 0 : Math.sign(x - med) * Infinity;
}

export function paceAlert({ platform, dailyBudget, spend }) {
  const cap = CAPS[platform];
  if (!cap || !(dailyBudget > 0)) return null;
  const ratio = spend / dailyBudget;
  if (ratio > cap) return { level: 'ALERT', rule: 'PACE',
    msg: `spend ${ratio.toFixed(2)}x budget, above the ${cap}x cap` };
  if (ratio > 1.5) return { level: 'WARN', rule: 'PACE',
    msg: `spend ${ratio.toFixed(2)}x budget` };
  return null;
}

// Chance of zero results if the usual rate per AED held (Poisson).
export function noResultsAlert({ today, history }) {
  const spendH = history.reduce((a, d) => a + d.spend, 0);
  const convH = history.reduce((a, d) => a + d.conversions, 0);
  if (today.conversions > 0 || spendH <= 0 || convH <= 0) return null;
  const lambda = (convH / spendH) * today.spend;
  const p0 = Math.exp(-lambda);
  if (p0 < 0.01) return { level: 'ALERT', rule: 'NO_RESULTS',
    msg: `0 results; expected ${lambda.toFixed(1)}, chance ${p0.toFixed(4)}` };
  return null;
}

export function costSpikeAlert({ today, history }) {
  if (today.conversions <= 0) return null;
  const past = history.filter((d) => d.conversions > 0)
    .map((d) => d.spend / d.conversions);
  if (past.length < 5) return null;
  const cpa = today.spend / today.conversions;
  const med = median(past);
  const z = modifiedZ(past, cpa);
  if (z > 3.5 && cpa > 1.5 * med) return { level: 'ALERT',
    rule: 'COST_SPIKE',
    msg: `cost/result ${cpa.toFixed(0)} vs ${med.toFixed(0)}` };
  return null;
}

export function trackingBreakAlert({ today, history }) {
  const conv = median(history.map((d) => d.conversions));
  const clk = median(history.map((d) => d.clicks));
  if (!(conv >= 3) || !(clk > 0)) return null;
  const clicksSteady = Math.abs(today.clicks - clk) / clk <= 0.3;
  if (clicksSteady && today.conversions <= 0.3 * conv) {
    return { level: 'ALERT', rule: 'TRACKING_BREAK',
      msg: `clicks steady, results ${today.conversions} vs usual ${conv}` };
  }
  return null;
}

export function deliveryAlert({ dailyBudget, today, history }) {
  const med = median(history.map((d) => d.spend));
  if (!(dailyBudget > 0) || !(med > 0)) return null;
  if (today.spend < 0.3 * med) return { level: 'WARN', rule: 'DELIVERY',
    msg: `spend ${today.spend} vs usual ${med}` };
  return null;
}

export function evaluate(input) {
  const a = { ...input, spend: input.today.spend };
  return [paceAlert(a), noResultsAlert(input), costSpikeAlert(input),
    trackingBreakAlert(input), deliveryAlert(input)].filter(Boolean);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: alert-check.mjs input.json');
    process.exit(2);
  }
  const out = evaluate(JSON.parse(fs.readFileSync(file, 'utf8')));
  for (const r of out) console.log(`${r.level} ${r.rule}: ${r.msg}`);
  if (out.length === 0) console.log('OK: no alert');
  process.exitCode = out.some((r) => r.level === 'ALERT') ? 1 : 0;
}
