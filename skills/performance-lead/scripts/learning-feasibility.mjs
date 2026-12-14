#!/usr/bin/env node
// Can this ad set or campaign leave learning at this budget?
// Input: JSON {"platform":"meta|tiktok|google-troas|google-tcpa",
//  "dailyBudget":300,"costPerResult":40,"targetCpa":40,"avgCpa7":40}
// Rules (sources S4001, S4002, S4004, S9011); thresholds in the files.
// Run: node learning-feasibility.mjs input.json  (exit 1 when NO)
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const RULES = {
  meta: { results: 50, days: 7 },
  'google-troas': { results: 15, days: 30 },
  'google-tcpa': { results: 30, days: 30 },
};

export function feasibility(inp) {
  const { platform, dailyBudget, costPerResult } = inp;
  if (!(dailyBudget > 0)) return { ok: false, reason: 'no budget' };
  if (platform === 'tiktok') {
    const cpa = inp.targetCpa || inp.avgCpa7 || costPerResult;
    if (!(cpa > 0)) return { ok: false, reason: 'no cost per result' };
    const ratio = dailyBudget / cpa;
    return { ok: ratio >= 10, ratio: +ratio.toFixed(1),
      reason: ratio >= 10 ? 'budget is 10x cost or more'
        : `budget ${ratio.toFixed(1)}x cost, needs 10x` };
  }
  const rule = RULES[platform];
  if (!rule) return { ok: false, reason: `unknown platform ${platform}` };
  if (!(costPerResult > 0)) return { ok: false, reason: 'no cost per result' };
  const expected = (dailyBudget * rule.days) / costPerResult;
  const needBudget = Math.ceil((rule.results * costPerResult) / rule.days);
  return { ok: expected >= rule.results, expected: +expected.toFixed(1),
    needDailyBudget: needBudget,
    reason: expected >= rule.results ? 'enough results expected'
      : `${expected.toFixed(1)} results in ${rule.days} days, `
        + `needs ${rule.results}; daily budget ${needBudget}` };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const inp = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const r = feasibility(inp);
  console.log(`${r.ok ? 'YES' : 'NO'}: ${r.reason}`);
  process.exit(r.ok ? 0 : 1);
}
