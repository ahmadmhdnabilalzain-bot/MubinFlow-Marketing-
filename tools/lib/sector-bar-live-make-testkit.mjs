// Live run of a real order through brief, concept and comparison (LEDGER
// 5af), on a throwaway copy of our own site's order: the real flow's
// `make website-concept` with the signed brief, the sector-bar door on
// every call, then the real built site walked and recorded on this
// machine and compared. Seats are scripted (USD 0, no paid call); the
// guides, studies and reference pages are stand-ins of our own.
//   node --import tsx tools/lib/sector-bar-live-make-testkit.mjs
// Its output is filed in lab/sector-bar-wire/run.txt.
import { LIVE } from './website-order.mjs';
import '../../tools/lib/open-hold-for-tests.mjs';
import '../../tools/lib/gate-testkit.mjs';
import '../../tools/lib/sector-bar-testkit.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { config } from '../../tools/lib/gen-loop-testkit.mjs';
import { plantBrief } from '../../tools/lib/brief-fixture.mjs';
import { cardConcept, pickedCard }
  from '../../tools/lib/concept-expand.mjs';
import { brandHeader } from '../../tools/lib/make-concept.mjs';
import { docOf } from '../../tools/lib/make-host.mjs';
import { openMakeHost } from '../../tools/lib/make-util.mjs';
import { makeDispatch } from '../../tools/lib/visual-flow-make.mjs';
import * as stand from '../../tools/lib/cards-expand-standin.mjs';
import { makeDeps } from '../../tools/visual-flow.mjs';
import { barFor } from '../../tools/lib/sector-bar.mjs';
import { beforeConcept } from '../../tools/lib/cards-test-kit.mjs';
import { cardPickRecord } from '../../tools/lib/card-pick.mjs';
import { withOrderFile } from '../../tools/lib/sector-bar-door.mjs';
import { gatedCommand, withUsage } from '../../tools/lib/usage.mjs';
import { barCompareStep } from '../../tools/lib/sector-bar-step.mjs';
import { barCompareProblems } from '../../tools/lib/sector-bar-compare.mjs';
import { walkSite } from '../../tools/lib/sector-bar-record.mjs';
import { referenceSheets } from '../../tools/lib/sector-bar-sheets.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const JOB = 'INT-rehearsal';
const top = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-live-'));
const dir = path.join(top, 'order');
fs.cpSync(path.join(ROOT, LIVE), dir,
  { recursive: true });
const jobs = path.join(top, 'jobs');
fs.mkdirSync(path.join(jobs, 'internal', JOB), { recursive: true });
process.env.MF_JOBS_ROOT = jobs;
process.env.MF_SPEND_ROOT = path.join(jobs, 'spend');
const file = path.join(dir, 'order.json');
// the order as it stood after the brief and the pick, before the concept
const early = beforeConcept(JSON.parse(fs.readFileSync(file, 'utf8')));
early.ownerPick = cardPickRecord(file, JSON.parse(fs.readFileSync(
  path.join(dir, 'docs/card-pick.json'), 'utf8')), 'owner',
'2026-12-21T00:00:00Z');
fs.writeFileSync(file, JSON.stringify(early));
const order = JSON.parse(fs.readFileSync(file, 'utf8'));
plantBrief(jobs, order.orderId);
const usage = () => fs.readFileSync(path.join(jobs, 'internal', JOB,
  'usage.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);

/** A scripted seat through the real gateway: it says yes or how. */
const through = (answer) => async (q) => gatedCommand({ provider:
  'anthropic', model: 'claude-opus-5-6', estimateUsd: 0.1,
  query: q.task, stepKind: q.step === 'review' || q.step === 'rank'
    ? 'review' : 'make', askStep: q.step }, async (k) => {
  const a = await answer(q);
  const lines = k.bar && q.step !== 'rank' ? `\n<bar>\n${k.bar.points
    .map((p) => `${p.id}: ${k.bar.judging ? 'yes - seen on the sheets'
      : 'the first screen states it'}`).join('\n')}\n</bar>` : '';
  return { ...a, text: `${a.text}${lines}`, costUsd: 0.0001 };
});

console.log('BRIEF signed:', order.signed.includes('client-brief'));
const rule = await import('../../packages/contract/src/index.ts');
const brand = brandHeader(order);
const concept = cardConcept(order, pickedCard(order), brand, rule);
const w = await openMakeHost(file, order);
const had = await docOf(w, 'website-concept');
await w.close();
const next = (had?.record.envelope.version ?? 0) + 1;
await withOrderFile(file, () => makeDispatch('make', file,
  'website-concept', { 'job-number': JOB, 'jobs-root': jobs },
  { ...makeDeps(), ask: through((q) => stand.standInReview(concept.id)(q)),
    captureProbe: async () => [], ensure: async () => {},
    session: stand.standInSession(stand.submission(order, concept, brand,
      next)) }));
for (const l of usage()) {
  if (l.bar) console.log('CALL', l.step, 'bar', l.bar.row, 'points',
    l.bar.points.length, 'unsaid', l.bar.unsaid?.length ?? 0);
}

const site = (to, title, colour) => {
  fs.mkdirSync(to, { recursive: true });
  fs.writeFileSync(path.join(to, 'index.html'), `<!doctype html>
<meta name="viewport" content="width=device-width"><title>${title}</title>
<nav><a href="b.html">More</a></nav><body style="margin:0">${[1, 2, 3, 4]
    .map((n) => `<section style="height:100vh;background:${colour}${n}${n};`
      + `color:#fff"><h1>${title} ${n}</h1><button>Ask</button></section>`)
    .join('')}`);
  fs.writeFileSync(path.join(to, 'b.html'), `<h1>${title} more</h1>`);
  return to;
};
const frames = path.join(top, 'frames');
const bar = barFor(order);
for (const [i, s] of bar.studies.entries()) {
  const made = await walkSite(site(path.join(top, `ref-${i}`),
    `Stand-in ${i}`, `#${i + 3}a`));
  const to = path.join(frames, bar.row.id, s.store);
  fs.mkdirSync(to, { recursive: true });
  for (const files of Object.values(made)) {
    for (const f of files) fs.copyFileSync(f, path.join(to,
      path.basename(f)));
  }
}

const built = JSON.parse(fs.readFileSync(file, 'utf8'));
built.records.push({ artifact: 'website-build', buildDir: 'build',
  finished: 'live', version: 1 });
fs.writeFileSync(file, JSON.stringify({ ...built, judgeBy: undefined }));
const judge = through(async (q) => {
  if (q.step === 'review') return { text: 'Seen.' };
  const labels = [...new Set(q.files.map((f) => f.name.split('-')[1]))];
  const mine = q.files.find((f) => f.name.includes('-main-')
    && f.bytes.equals(ourFirst)).name.split('-')[1];
  console.log('RANK sheets', q.files.length, 'sites', labels.join(' '),
    'ours is', mine);
  const ranking = [...labels.filter((l) => l !== mine), mine];
  return { text: JSON.stringify({ weakestFirst: ranking,
    why: Object.fromEntries(ranking.slice(0, -1).map((l) => [l,
      [{ aspect: 'motion', why: 'less moves as the page scrolls' }]])) }) };
});
let ourFirst;
const walk = async (d) => {
  const made = await walkSite(d);
  ourFirst = fs.readFileSync(made.main[0]);
  console.log('OUR WALK', Object.entries(made).map(([k, f]) =>
    `${k}:${f.length}`).join(' '));
  return made;
};
const result = await withOrderFile(file, () => barCompareStep({ file,
  jobNumber: JOB, deps: { ask: judge, walk, jobsRoot: jobs,
    loop: config(false), frames: (row, st) =>
      referenceSheets(row, st, frames) } }));
console.log('COMPARE', JSON.stringify(result));
const after = JSON.parse(fs.readFileSync(file, 'utf8'));
console.log('ENTRY place', after.barCompare[0].place, 'of',
  after.barCompare[0].of, 'weaker', after.barCompare[0].weaker);
console.log('APPROVE problems:', barCompareProblems(after, 1, file));
fs.rmSync(top, { recursive: true, force: true });
