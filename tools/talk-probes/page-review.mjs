// Runs the real step (pageReviewStep) for the page-review channel. The
// judge and the walks are stand-ins; the order and its builds are made up.
import 'tsx';
import { counted } from './calls.mjs';
import '../lib/open-hold-for-tests.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { aspectsAsked } from '../lib/cd-judge.mjs';
import { pageReviewDue, pageReviewStep } from '../lib/page-review.mjs';
import { pageTalkProblems } from '../lib/page-review-talk.mjs';
import { POINTS } from '../lib/page-review-verdict.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';

const rubric = JSON.stringify({ scores: Object.fromEntries(
  aspectsAsked('page', []).map((a) => [a, 9])), critique: Object.fromEntries(
  aspectsAsked('page', []).map((a) => [a, { visual: 'the screens',
    copy: 'the heading', critique: 'clear' }])),
template: { yes: false, reason: 'its own layout' },
notes: { concept: 'keep', copy: 'keep', art: 'The art is kept.' } });

const site = (n) => ({ originality: n, points: Object.fromEntries(
  [...POINTS, 'copy', 'icons', 'texture', 'forms'].map((p) => [p, { score: n,
    page: 'home', seen: 'the first screen as it was walked' }])) });

/** One made-up order; `run(ours)` steps it, `build()` adds a new build. */
function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'page-talk-'));
  fs.mkdirSync(path.join(dir, 'build'));
  fs.writeFileSync(path.join(dir, 'build', 'index.html'), '<h1>Words.</h1>');
  const sheet = path.join(dir, 'sheet.jpg');
  const mine = path.join(dir, 'ours.jpg');
  fs.writeFileSync(sheet, 'sheet');
  fs.writeFileSync(mine, 'ours');
  const file = path.join(dir, 'order.json');
  const record = { artifact: 'website-build', kind: 'make',
    buildDir: 'build' };
  fs.writeFileSync(file, JSON.stringify({ orderId: 'p1', client: 'a-shop',
    sector: 'software', records: [record] }));
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  const build = () => fs.writeFileSync(file, JSON.stringify({ ...read(),
    records: [...read().records, record] }));
  const calls = [];
  const ask = (ours, lost) => async (q) => {
    calls.push(q.step);
    if (q.step === lost) throw new Error('the seat run failed');
    if (q.step === 'rubric') {
      return { text: rubric, costUsd: 0, model: 'judge-probe' };
    }
    if (q.step === 'rule') return {
      text: ruled('Mend the first screen.', false) };
    if (q.step === 'have') return { text: had('I have it and act on it.') };
    const letters = /websites, ([A-Z, ]+), each/.exec(q.task)[1].split(', ');
    const own = q.files.find((f) => f.bytes.toString() === 'ours')
      .name.split('-')[1];
    return { costUsd: 0, model: 'judge-probe', text: JSON.stringify({ sites:
      Object.fromEntries(letters.map((l) =>
        [l, site(l === own ? ours : 6)])) }) };
  };
  const run = (ours, lost) => pageReviewStep({ file, jobNumber: 'P-1', deps: {
    jobsRoot: dir, walk: async () => ({ main: [mine], phone: [mine] }),
    frames: (row, studies) => studies.filter((s) => s.store).map((s) =>
      ({ name: s.store, sheets: { main: [sheet], phone: [sheet] } })),
    ask: counted(ask(ours, lost)), fileVerdict: async () => {} } });
  return { run, build, read, calls };
}

const talk = (w) => w.read().talks[0];

export default async function probe() {
  const good = world();
  await good.run(3);
  const block = pageTalkProblems(good.read());
  assert.equal(pageReviewDue(good.read()), true);
  const asked = good.calls.length;
  await good.run(9);
  assert.equal(good.calls.length, asked, 'an unchanged build is not judged');
  good.build();
  assert.deepEqual(await good.run(9), { ok: true });
  assert.equal(pageReviewDue(good.read()), false);
  const never = world();
  for (let n = 0; n < 3; n += 1) {
    await never.run(3);
    never.build();
  }
  await assert.rejects(never.run(3, 'rule'), /seat run failed/);
  assert.equal(pageReviewDue(never.read()), true);
  const ruled = await never.run(3);
  assert.match(ruled.returns[0], /^ruling: Mend the first screen/);
  assert.deepEqual(never.read().approvals.map((r) => [r.kind, r.to, r.seat]),
    [['held', 'account-manager', 'web-developer']]);
  return { block, confirmed: talk(good), third: talk(never) };
}
