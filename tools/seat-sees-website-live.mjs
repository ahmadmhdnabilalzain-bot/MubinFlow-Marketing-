#!/usr/bin/env node
// fix-seat-sees live proof, website (LEDGER 4kg, 4us, 4tr): the real
// build maker (tools/lib/website-build-maker.mjs) makes one page on the
// session (Sonnet, the Claude Code login, no API key). The owner's
// judging hold (4ts, 4oj) is respected: no Opus review is asked of a
// model. The review step runs on a recording ask, so the proof is what
// its call carries: the page shot at 390 and 1440 px, above the fold
// and full. Writes the pictures and the record to the out dir.
//   node --import tsx tools/seat-sees-website-live.mjs [out-dir]
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { buildMaker } from './lib/website-build-maker.mjs';
import { claudeAsk } from './lib/claude-ask.mjs';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { OPUS }
  from './lib/claude-pair.mjs';

const repo = path.resolve(import.meta.dirname, '..');
const out = path.resolve(process.argv[2]
  ?? `${repo}/lab/reach/fix-seat-sees/website`);
fs.mkdirSync(out, { recursive: true });
process.env.MF_JOBS_ROOT = path.join(out, 'jobs');
const concept = { id: 'c1', centralIdea: 'Bread by three, warm to the '
  + 'last crumb: a neighbourhood bakery in Al Quoz, Dubai',
palette: ['2b1d12', 'f3e3c3', 'c0562b'], layout: ['hero', 'menu',
  'hours'], heroTreatment: 'full-bleed photograph', lookAndFeel: 'warm' };
const order = { records: [{ artifact: 'website-concept', files: ['c'] }],
  picks: [{ concept: 'c1' }], spend: null };
const seen = [];
const ask = async (r) => {
  if (/Review against/.test(r.system)) {
    seen.push({ step: 'review', files: (r.files ?? []).map((f) => ({
      name: f.name, bytes: f.bytes.length, type: f.type })) });
    for (const f of r.files ?? []) {
      fs.writeFileSync(path.join(out, f.name), f.bytes);
    }
    // a recording stand-in: no model judges while the hold is on
    const checked = [...String(r.carried ?? '').matchAll(
      /## segment (\S+)/g)].map((m) => ({ segment: m[1],
      reason: 'recorded only: the review is held by the owner' }));
    return { text: JSON.stringify({ adjustments: [], checked }),
      model: OPUS, costUsd: 0 };
  }
  const a = await claudeAsk(r);
  seen.push({ step: 'draft', model: a.model, costUsd: a.costUsd,
    files: (r.files ?? []).length });
  return a;
};
const loop = { ...loopConfig(), reviewHold: { held: false } };
const res = await buildMaker({ live: true, ask, premake: undefined,
  read: () => ({ body: { landingConcepts: [concept] } }),
  jobsRoot: process.env.MF_JOBS_ROOT, loop,
  clip: async () => [] })({ order, jobNumber: 'INT-seat-sees-web',
  file: path.join(out, 'order.json') });
fs.writeFileSync(path.join(out, 'record.json'), JSON.stringify({ seen,
  ok: res.ok ?? true, message: res.message }, null, 1));
console.log(JSON.stringify(seen, null, 1));
