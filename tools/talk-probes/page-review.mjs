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
import { config } from '../lib/gen-loop-testkit.mjs';
import { had, lifting, ruled } from '../lib/had-testkit.mjs';
import { reviewed } from '../lib/sector-bar-step.mjs';
import { refusedPage } from '../lib/site-build/refused.mjs';
import { makes, SAME, seesNew, step, walking, movedOn }
  from './plant.mjs';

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
export function world({ stands = false } = {}) {
  // set, the builder is asked and hands back the pages unchanged
  const idle = { on: false };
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
  let n = 0;
  // the builder: what it answers is what stands built
  // each build shows words the last one did not
  const page = counted(async (q) => `<h1>Words.</h1><p>${
    'Again. '.repeat(n += 1)}</p><!-- ${q.differences}${makes(q)} -->`);
  const builds = [];
  const maker = async (q) => {
    builds.push(q.differences);
    if (!idle.on) {
      // the refused page, read as the real maker reads it
      const { note } = await refusedPage(q.refused,
        { shots: async () => [] });
      fs.writeFileSync(path.join(dir, 'build', 'index.html'),
        await page({ ...q, note }));
    }
    return { records: [{ ...record, finished: `r${builds.length}` }],
      doc: { envelope: { version: 1 }, body: {} } };
  };
  const flow = { main: async ([, at, rec]) => fs.writeFileSync(at,
    JSON.stringify({ ...read(), records: [...read().records,
      JSON.parse(fs.readFileSync(rec, 'utf8'))] })) };
  // a build from outside the repair, as a client's change makes one
  const build = async () => {
    const made = await maker({ step: 'build', differences: '' });
    const to = path.join(dir, 'rec.json');
    fs.writeFileSync(to, JSON.stringify(made.records[0]));
    await flow.main([0, file, to]);
  };
  const calls = [];
  const ask = (ours, lost) => async (q) => {
    // the two seats of a "stands" find only taste
    const lift = lifting(q.task);
    if (lift) return { text: lift, costUsd: 0, model: 'judge-probe' };
    // the look at every page is its own test's matter: all right here
    if (q.step === 'pages') {
      return { text: '{"met":true,"words":"Read."}', costUsd: 0,
        model: 'judge-probe' };
    }
    calls.push(q.step);
    if (typeof lost === 'function' ? lost(q) : q.step === lost) {
      throw new Error('the seat run failed');
    }
    if (q.step === 'rubric') {
      return { text: rubric, costUsd: 0, model: 'judge-probe' };
    }
    if (q.step === 'rule') return {
      text: ruled('Mend the first screen.', stands) };
    if (q.step === 'have') return { text: had('I have it and act on it.') };
    // whether the page as it stands built meets the ruling
    if (q.step === 'met') {
      const built = () => fs.readFileSync(path.join(dir, 'build',
        'index.html'), 'utf8');
      return { text: JSON.stringify({ met: !walking() || seesNew(built()),
        seen: true, words: 'Read.' }) };
    }
    const letters = /websites, ([A-Z, ]+), each/.exec(q.task)[1].split(', ');
    const own = q.files.find((f) => f.bytes.toString() === 'ours')
      .name.split('-')[1];
    return { costUsd: 0, model: 'judge-probe', text: JSON.stringify({ sites:
      Object.fromEntries(letters.map((l) =>
        [l, site(l === own ? ours : 6)])) }) };
  };
  const ctx = (ours, lost) => ({ file, jobNumber: 'P-1', flow, maker, deps: {
    jobsRoot: dir, loop: config(false),
    walk: async () => ({ main: [mine], phone: [mine] }),
    frames: (row, studies) => studies.filter((s) => s.store).map((s) =>
      ({ name: s.store, sheets: { main: [sheet], phone: [sheet] } })),
    ask: counted(ask(ours, lost)), fileVerdict: async () => {} } });
  const run = (ours, lost) => pageReviewStep(ctx(ours, lost));
  // in the walk to `acted` the repair passes the score: `met` alone decides
  const back = (lost, ours = walking() ? 9 : 3) => reviewed(ctx(ours, lost));
  return { run, back, build, builds, read, calls, file, idle };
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
  await good.build();
  assert.deepEqual(await good.run(9), { ok: true });
  assert.equal(pageReviewDue(good.read()), false);
  const never = world();
  for (let n = 0; n < 3; n += 1) {
    await never.run(3);
    await never.build();
  }
  await assert.rejects(never.run(3, 'rule'), /seat run failed/);
  assert.equal(pageReviewDue(never.read()), true);
  // the failed ruling call waits its gap: the next run comes after it
  const onTime = movedOn(11);
  const ruled = await step(() => never.run(3),
    () => pageTalkProblems(never.read()).join('; '), SAME);
  onTime();
  assert.match(ruled.returns[0], /^ruling: /);
  // a repair is left: the builder is given the ruling, nothing is held
  await never.back();
  assert.match(never.builds.at(-1), /^ruling: /);
  // a row of the failed ruling run is gone again: nothing is held
  assert.deepEqual(never.read().approvals ?? [], []);
  await never.run(walking() ? 9 : 3);
  // the work is right: the run after it simply goes on
  if (process.env.TALK_PLANT === 'fresh') {
    await never.run(9);
    assert.deepEqual(pageTalkProblems(never.read()), []);
  }
  return { block, confirmed: talk(good), third: talk(never),
    spent: await noRepairLeft() };
}

/** Ruled with both repairs used: held for the Account Manager, and the
 * next step refuses with no build bought. */
async function noRepairLeft() {
  const w = world();
  for (let n = 0; n < 3; n += 1) {
    await w.run(3);
    await w.build();
  }
  await w.run(3);
  fs.writeFileSync(w.file, JSON.stringify({ ...w.read(), barTries: [
    { kind: 'repair' }, { kind: 'repair' }] }));
  const made = w.builds.length;
  for (let n = 0; n < 2; n += 1) assert.equal((await w.back()).ok, false);
  assert.equal(w.builds.length, made);
  assert.deepEqual(w.read().approvals.map((r) => [r.kind, r.to, r.seat]),
    [['held', 'account-manager', 'web-developer']]);
}
