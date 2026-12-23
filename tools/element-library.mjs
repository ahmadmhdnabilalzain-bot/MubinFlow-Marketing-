#!/usr/bin/env node
// The element library of ours (LEDGER 4tl): where each kind stands.
//   node tools/element-library.mjs status
// Prints passed against target for each kind, and what exists in code
// (counted, not checked). Exit 0: the gap is tracked in
// org/ledger-debt.json (4tl), not by a red test.
import { catalogue, existing, refusals, standing }
  from './lib/element-library.mjs';
import { pathToFileURL } from 'node:url';

const pad = (v, n) => String(v).padStart(n);

export function statusLines(cat = catalogue(), rows = standing(cat),
  have = {}, refused = []) {
  const out = ['kind              theirs  exists   ready  passed  target'
    + '  short'];
  for (const k of cat.kinds) {
    const s = rows.find((r) => r.id === k.id);
    const short = Math.max(0, k.target - s.passed);
    out.push(`${k.id.padEnd(16)} ${pad(k.theirs, 7)} `
      + `${pad(have[k.id] ?? 0, 7)} ${pad(s.ready ?? 0, 7)} `
      + `${pad(s.passed, 7)} ${pad(k.target, 7)} ${pad(short, 6)}`);
  }
  const short = rows.filter((r) => r.passed < r.target).length;
  out.push(`${short} of ${rows.length} kinds short of target`);
  out.push(`${refused.length} records refused by the guidelines (4tn)`);
  for (const x of refused) {
    out.push(`  refused ${x.kind} ${x.id}: ${x.reasons.join('; ')}`);
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  if (process.argv[2] !== 'status') {
    console.error('usage: node tools/element-library.mjs status');
    process.exit(2);
  }
  const cat = catalogue();
  console.log(statusLines(cat, standing(cat, undefined, {}),
    await existing(cat), refusals(cat)).join('\n'));
}
