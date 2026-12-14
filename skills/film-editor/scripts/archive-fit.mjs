#!/usr/bin/env node
// Fits a generated-source archive to a smaller budget.
// Usage: archive-fit.mjs <plan.json>. Plans, safest first: whole (all
// kept whole), mixed (accepted clips whole, the rest trimmed), trimmed
// (all trimmed to used frames plus handles). Sizes are in `unit`.
import fs from 'node:fs';

const BYTES = { GB: 1e9, GiB: 2 ** 30 };
const round = (n) => Math.round(n * 100) / 100;

export function toUnit(value, from, to) {
  if (!BYTES[from] || !BYTES[to]) throw new Error(`unit ${from}/${to}`);
  return (value * BYTES[from]) / BYTES[to];
}

export function plans(input) {
  const { accepted: a, rest: r, records: rec = 0 } = input;
  return [
    { plan: 'whole', size: a.whole + r.whole + rec,
      loss: 'none; every re-time and repair stays possible' },
    { plan: 'mixed', size: a.whole + r.trimmed + rec,
      loss: 'a re-time of a non-accepted clip beyond its handles' },
    { plan: 'trimmed', size: a.trimmed + r.trimmed + rec,
      loss: 'a re-time or repair of any clip beyond its handles' },
  ];
}

export function fit(input) {
  const budget = round(toUnit(input.budget.value, input.budget.unit,
    input.unit));
  const rows = plans(input).map((p) => ({ ...p, size: round(p.size),
    fits: p.size <= budget, spare: round(budget - p.size) }));
  const pick = rows.find((p) => p.fits) || null;
  return { budget, unit: input.unit, removed: input.neverUsed || 0,
    rows, pick };
}

const isMain = process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].split('/').pop());
if (isMain) {
  if (!process.argv[2]) {
    console.error('usage: archive-fit.mjs <plan.json>');
    process.exit(2);
  }
  const r = fit(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')));
  console.log(`budget ${r.budget} ${r.unit}; never-used removed ` +
    `${r.removed} ${r.unit}`);
  for (const p of r.rows) {
    console.log(`${p.plan}: ${p.size} ${r.unit}, ${p.fits ? 'fits' : 'over'}` +
      ` (spare ${p.spare})`);
    console.log(`  accepts: ${p.loss}`);
  }
  if (r.pick) console.log(`safest that fits: ${r.pick.plan}`);
  else console.log('NO PLAN FITS: say so and propose a larger budget');
  process.exit(r.pick ? 0 : 1);
}
