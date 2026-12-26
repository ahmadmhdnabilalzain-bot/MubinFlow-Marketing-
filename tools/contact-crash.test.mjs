// The contact check killed at each file write in turn, then run again to
// the end: nothing is bought twice, the rows are those of a clean run, and
// no refused page is delivered. A silent seat is asked on the clock only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { site } from './lib/contact-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { talkProblems } from './lib/talks.mjs';

const KILL = 'killed here';
const real = fs.renameSync;

/** `fn` with the run killed at the `at`-th file it would put in place. */
async function killedAt(at, fn, hit = {}) {
  let n = 0;
  fs.renameSync = (...a) => {
    n += 1;
    if (n === at) {
      hit.file = String(a[1]);
      throw new Error(KILL);
    }
    return real(...a);
  };
  try { await fn(); } catch (e) {
    if (e.message !== KILL) throw e;
  } finally { fs.renameSync = real; }
  return n;
}

const key = (c) => `${c.step}|${c.task}`;
const shape = (w) => ({
  talks: w.talks().map((t) => [t.id.replace(/@.*/, ''), t.state]),
  rows: w.rows().map((r) => r.matter.replace(/@.*/, '')),
  blocked: talkProblems(w.talks()).length > 0 });

/** Two builds: a finding, then a page the specialist still refuses; and
 * one the director refuses, argued to a yes. */
const STORIES = {
  finding: { said: {}, builds: 2 },
  // the director answers by what is asked, so a lost answer comes again
  signature: { said: { 'contact-sign': (a) => (a.task.includes('(turn ')
    ? { sign: true } : { sign: false, why: 'a page missed' }) },
  builds: 1 },
  silent: { said: { 'contact-check': '' }, builds: 1 },
};

async function play(story, at = 0) {
  const w = site({ said: { ...story.said } });
  let writes = 0;
  const hit = {};
  for (let b = 0; b < story.builds; b += 1) {
    if (b) { w.page(`Go ${b}`); w.next(); }
    if (at > writes) writes += await killedAt(at - writes, w.run, hit);
    else writes += await killedAt(0, w.run);
    await w.run();
  }
  return { w, writes, hit: hit.file ?? '' };
}

for (const [name, story] of Object.entries(STORIES)) {
  test(`killed at every write: ${name}`, async () => {
    const clean = await play(story);
    if (name !== 'silent') {
      assert.equal(new Set(clean.w.calls.map(key)).size, clean.w.calls.length,
        'the clean run bought a request twice');
    }
    assert.ok(clean.writes > 0);
    for (let at = 1; at <= clean.writes; at += 1) {
      const { w, hit } = await play(story, at);
      const what = `${name}, write ${at} of ${clean.writes}`;
      assert.deepEqual(shape(w), shape(clean.w), what);
      // an accepted answer is bought once: only the one whose own keeping
      // was killed is asked again. A silent seat's answer is none.
      const lost = hit.includes('contact-kept') ? 1 : 0;
      if (name !== 'silent') {
        assert.equal(w.calls.length, clean.w.calls.length + lost, what);
      }
    }
  });
}

const HOUR = 3_600_000;
const SILENT = { silent: '', prose: 'It looks fine to me.',
  odd: { summary: 'x', findings: 'none' },
  throwing: () => { throw new Error('the model is down'); } };
for (const [name, v] of Object.entries(SILENT)) {
  for (const step of ['contact-check', 'contact-sign', 'contact-confirm']) {
    test(`30 hours, ${step} answering ${name}`, async (t) => {
      t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1) });
      const w = site({ said: {} });
      if (step === 'contact-confirm') {
        await w.run();
        w.page('Press');
        w.next();
      }
      w.said[step] = v;
      const before = w.count(step);
      const rows = new Set();
      // the step runs every 10 minutes; the clock frees a silent row
      for (let n = 0; n <= 180; n += 1) {
        const out = await w.run();
        assert.equal(out.code, 'held');
        assert.equal(w.rows().length, 1, `rows at ${n / 6} h`);
        rows.add(w.rows()[0].matter);
        t.mock.timers.tick(HOUR / 6);
      }
      assert.equal(rows.size, 1);
      // two at first, then 10 min, 1, 6, 12, 18, 24 and 30 h
      assert.equal(w.count(step) - before, 9);
      assert.ok(talkProblems(w.talks()).length);
    });
  }
}

test('30 hours with the clock releasing the row: the same asks', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1) });
  const w = site({ said: { 'contact-check': '' } });
  const out = await w.run();
  assert.equal(out.held[0].clock, true);
  for (const at of [10, 60, 360, 720, 1080, 1440, 1800]) {
    t.mock.timers.setTime(Date.UTC(2027, 0, 1) + at * 60_000);
    await releaseRow(w.file, 'J-1', { matter: out.held[0].matter,
      words: 'The clock asks again.', by: 'operations-manager', clock: true });
    assert.equal((await w.run()).code, 'held');
    assert.equal(w.rows().length, 1);
  }
  assert.equal(w.count('contact-check'), 9);
});

test('silent ruler, 30 h by the clock: asks, one row', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1) });
  const w = site({ findings: [], said: { 'contact-rule': '',
    'contact-sign': { sign: false, why: 'a page missed' } } });
  const out = await w.run();
  assert.equal(out.code, 'held');
  assert.equal(out.held[0].clock, true);
  let asks = w.count('contact-rule');
  const all = w.calls.length;
  for (const at of [10, 60, 360, 720, 1080, 1440, 1800]) {
    t.mock.timers.setTime(Date.UTC(2027, 0, 1) + at * 60_000);
    await releaseRow(w.file, 'J-1', { matter: w.rows()[0].matter,
      words: 'The clock asks again.', by: 'operations-manager', clock: true });
    assert.equal((await w.run()).code, 'held', `${at} min`);
    assert.equal(w.rows().length, 1, `rows at ${at} min`);
    assert.ok(w.count('contact-rule') > asks, `not asked at ${at} min`);
    asks = w.count('contact-rule');
  }
  // only the ruler is asked again; nothing else is bought
  assert.equal(w.calls.length - all, asks - 2);
  console.log(`contact-rule asks in 30 h: ${asks}`);
});
