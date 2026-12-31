#!/usr/bin/env node
// Pace review of a rendered film: the long quiet passages and the
// strongest one to compare them with. A cue to look, never a score.
//   node tools/pace-review.mjs film.mp4 [more.mp4] [--tail 1.2]
//     [--window 1.4] [--max-quiet 3] [--json] [--out report.json]
// --max-quiet makes a quiet run longer than that many seconds exit 1,
// for a flow that wants a gate; without it the exit code is 0.
// Method idea: see tools/NOTICE. No model call, no network.
import fs from 'node:fs';
import { paceReview } from './lib/pace-review.mjs';

const args = process.argv.slice(2);
const take = (name) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? undefined : args.splice(i, 2)[1];
};
const json = args.includes('--json') && args.splice(args.indexOf(
  '--json'), 1).length > 0;
const tail = take('tail'), windowS = take('window');
const maxQuiet = take('max-quiet'), out = take('out');
const files = args;

function show(r) {
  console.log(`${r.file}  ${r.seconds}s  last ${r.tailLeftOut}s left out`);
  console.log(`  median changed area ${(r.medianArea * 100).toFixed(1)}%`
    + `  under 1% in ${(r.localShare * 100).toFixed(0)}% of samples`
    + `  at least 8% in ${(r.wideShare * 100).toFixed(0)}%`);
  for (const [tag, list] of [['quiet', r.quietRuns.slice(0, 3)],
    ['inspect', r.inspect.slice(0, 2)],
    ['compare', r.strongest ? [r.strongest] : []]]) {
    for (const p of list) console.log(`  ${tag.padEnd(7)} `
      + `${p.start.toFixed(1)}-${p.end.toFixed(1)}s `
      + `mean ${(p.meanArea * 100).toFixed(1)}%`);
  }
}

async function main() {
  if (files.length === 0) throw new Error('usage: pace-review.mjs film.mp4'
    + ' [--tail s] [--window s] [--max-quiet s] [--json] [--out f.json]');
  if (out && fs.existsSync(out)) throw new Error(`${out} exists`);
  const reports = [];
  for (const f of files) {
    reports.push(await paceReview(f, { ...(tail && { tail: Number(tail) }),
      ...(windowS && { windowS: Number(windowS) }) }));
  }
  if (out) fs.writeFileSync(out, JSON.stringify(reports, null, 2));
  if (json) console.log(JSON.stringify(reports, null, 2));
  else reports.forEach(show);
  if (maxQuiet !== undefined) {
    const long = reports.flatMap((r) => r.quietRuns.map((q) => [r.file, q]))
      .filter(([, q]) => q.end - q.start > Number(maxQuiet));
    for (const [f, q] of long) console.error(`${f}: quiet ${q.start}-`
      + `${q.end}s is longer than ${maxQuiet}s`);
    if (long.length) process.exitCode = 1;
  }
  console.log('Watch the flagged passages muted. A cue is not a verdict.');
}
main().catch((e) => { console.error(e.message); process.exit(2); });
