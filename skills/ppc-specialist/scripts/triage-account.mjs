#!/usr/bin/env node
// Triage for an inherited account: where the money went, what to stop.
// usage: node triage-account.mjs account.json [--json]
// input: {"targetCpa":220,"trackingSound":true,"irrelevantShare":0.2,
//   "campaigns":[{"name","spend","conversions"}]}
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const RULES = { topShare: 0.8, pauseMultiple: 3, rebuildShare: 0.5,
  maxCutShare: 0.3 };

export function triage(a) {
  const cs = [...(a.campaigns || [])].sort((x, y) => y.spend - x.spend);
  const total = cs.reduce((n, c) => n + c.spend, 0);
  const out = { total, top: [], pause: [], verdict: '', notes: [] };
  if (!total) {
    out.verdict = 'no spend: nothing to triage';
    return out;
  }
  let run = 0;
  for (const c of cs) {
    if (run / total >= RULES.topShare) break;
    out.top.push(c.name);
    run += c.spend;
  }
  const limit = a.targetCpa * RULES.pauseMultiple;
  const zero = cs.filter((c) => c.conversions === 0 && c.spend >= limit);
  if (a.trackingSound) {
    out.pause = zero.map((c) => c.name);
    const cut = zero.reduce((n, c) => n + c.spend, 0) / total;
    if (cut > RULES.maxCutShare) out.notes.push(
      `pausing cuts ${Math.round(cut * 100)}% of spend: stage over weeks`);
  } else if (zero.length) {
    out.notes.push('zero-result campaigns kept: tracking not sound');
  }
  if (!a.trackingSound) out.verdict = 'fix tracking first';
  else if ((a.irrelevantShare || 0) > RULES.rebuildShare) {
    out.verdict = 'rebuild structure';
  } else out.verdict = 'repair';
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const f = process.argv[2];
  if (!f) {
    console.error('usage: triage-account.mjs account.json');
    process.exit(2);
  }
  const r = triage(JSON.parse(fs.readFileSync(f, 'utf8')));
  if (process.argv.includes('--json')) console.log(JSON.stringify(r, null, 2));
  else {
    console.log(`spend ${r.total}; top 80%: ${r.top.join(', ') || '-'}`);
    console.log(`pause: ${r.pause.join(', ') || 'none'}`);
    r.notes.forEach((n) => console.log(`note: ${n}`));
    console.log(`verdict: ${r.verdict}`);
  }
}
