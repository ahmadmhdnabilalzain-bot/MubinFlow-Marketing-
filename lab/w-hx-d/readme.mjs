#!/usr/bin/env node
// Counts for README.md from org/horizonx-catalogue/d.json.
import fs from 'node:fs';
const rows = JSON.parse(fs.readFileSync(
  new URL('../../org/horizonx-catalogue/d.json', import.meta.url)));
const fam = {};
for (const r of rows) {
  const f = (fam[r.family] ||= { n: 0, held: 0, gap: 0, ctl: 0, rng: 0,
    paid: 0, move: 0 });
  f.n++;
  if (r.ours.length) f.held++;
  if (r.gap) f.gap++;
  f.ctl += r.controls?.count || 0;
  f.rng += r.controls?.ranges.length || 0;
  if (/membership|members only/.test(r.tier)) f.paid++;
  const b = r.behaviour || {};
  if ([b.onLoad, b.hover, b.click, b.drag, b.scroll]
    .some((x) => /changes/.test(x || ''))) f.move++;
}
console.log('| family | rows | technique held | gap | controls | ranges '
  + '| export gated | reacts |');
console.log('|---|---|---|---|---|---|---|---|');
for (const [k, f] of Object.entries(fam)) {
  console.log(`| ${k} | ${f.n} | ${f.held} | ${f.gap} | ${f.ctl} | ${f.rng}`
    + ` | ${f.paid} | ${f.move} |`);
}
console.log(`| total | ${rows.length} |`);
