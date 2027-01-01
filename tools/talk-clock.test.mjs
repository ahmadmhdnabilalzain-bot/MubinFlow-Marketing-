// The come-back clock: a held talk with a silent side is asked again 10
// minutes, 1 hour and then every 6 hours after it was held, by the order's
// own run; nobody answers by hand. Only the missing confirmation is asked.
import { liftSeat } from './lib/talk-seats.mjs';
import { jobTalks, lifting } from './lib/had-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';
import { approve } from './lib/approval-run.mjs';
import { atHome } from './lib/talk-home.mjs';
import { loadApprovals } from './lib/approvals.mjs';
import { fileHeld } from './lib/held-file.mjs';
import { heldRow } from './lib/held-row.mjs';
import { heldRoad, releaseLogo } from './lib/logo-held.mjs';
import { held as holds } from './lib/talk-ruling.mjs';
import { heldMake, releasePiece } from './lib/social-held.mjs';
import { withOutcome } from './lib/run-outcome.mjs';
import { releaseFile } from './lib/talk-release.mjs';
import { keepJson, readKept, settle, LATER } from './lib/talks.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';

const { heldTalk, world } = await import('./lib/held-testkit.mjs');

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../${f}`,
  import.meta.url), 'utf8'));
const { roads } = read('org/talk-roads.json');
const YES = { confirmed: true, words: 'I have it.' };
const rule = async () => ({ stands: true, words: 'Cut it.' });
const silent = async () => ({ words: '' });
const material = () => 'the page';

/** A talk of `channel`, ruled on and never confirmed. */
async function left(channel) {
  const talks = jobTalks();
  await settle(talks, { id: `${channel}:p1`, channel,
    opener: 'creative-director', answerer: 'copywriter',
    about: 'the heading', answer: 'the page', spent: true,
    read: async () => LATER, again: async () => LATER,
    rule, have: silent, material, act: async () => LATER },
  // on the clock the order ticks on, as every run of a job is
  () => '2026-12-21T08:00:00.000Z');
  return talks;
}

/** An order whose one step rests on that talk. `say` is what the silent
 * side answers from now on. */
async function held(channel) {
  const w = world({});
  const file = path.join(w.dir, 'docs', `${channel}.json`);
  keepJson(file, { talks: await left(channel) });
  const s = { w, asked: 0, made: 0, say: silent };
  const run = async () => {
    const kept = readKept(file);
    await unfinished({ talks: kept.talks, save: () => keepJson(file, kept),
      order: 'WL-15', matter: 'p1', file: w.order, at: w.now, rule, material,
      lift: liftSeat(async (_seat, task) => lifting(task)),
      have: async () => { s.asked += 1; return s.say(); } });
    s.made += 1;
    return { ok: true };
  };
  w.step(async () => {
    const got = await withOutcome(w.order, run, 'WL-15');
    if (!got.ok) throw Object.assign(new Error(got.message),
      { held: got.held?.[0] });
  });
  assert.equal(await w.tickAt(0), 'held', channel);
  return s;
}

/** The minutes, of those ticked, at which the silent side was asked. */
async function askedAt(s, minutes) {
  const got = [];
  for (const m of minutes) {
    const before = s.asked;
    await s.w.tickAt(m);
    if (s.asked > before) got.push(m);
  }
  return got;
}

const TEN = [5, 10, 11, 59, 60, 359, 360, 719, 720, 1079];

for (const [channel, road] of Object.entries(roads)) {
  if (road !== 'website') continue;
  test(`${channel}: asked again at 10, 60, 360 and 720, one row, one `
    + 'alarm, nothing made', async () => {
    const s = await held(channel);
    assert.deepEqual(await askedAt(s, TEN), [10, 60, 360, 720]);
    assert.equal(s.made, 0);
    assert.equal(s.w.rows().length, 1);
    assert.equal((await s.w.alarms()).length, 1);
  });
}

test('the due time and the count are on the order record, so a restart '
  + 'keeps them', async () => {
  const s = await held('copy-review');
  await askedAt(s, [10, 60]);
  const [noted] = (await s.w.record()).held;
  assert.equal(noted.tries, 2);
  assert.equal(noted.since, '2026-12-21T08:00:00.000Z');
  s.w.restart();
  assert.deepEqual(await askedAt(s, [61, 359, 360]), [360]);
});

test('a yes at a tick confirms: the row goes and the order goes on',
  async () => {
    const s = await held('copy-review');
    s.say = async () => YES;
    assert.equal(await s.w.tickAt(10), 'done');
    assert.equal(s.made, 1);
    assert.deepEqual(s.w.rows(), []);
    assert.equal((await s.w.record())?.held, undefined);
  });

/** The other roads: a row marked for the clock, and the clock's release
 * asks again without a word from anyone. */
const FOLDER = { logo: [heldRoad, releaseLogo],
  social: [heldMake, releasePiece] };

for (const [channel, road] of Object.entries(roads)) {
  if (!FOLDER[road]) continue;
  test(`${channel} on the ${road} road: the row is the clock's, ten clock `
    + 'releases add no word and no try', async () => {
    const [go, release] = FOLDER[road];
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clock-'));
    const file = path.join(dir, 'docs', `${channel}.json`);
    keepJson(file, { talks: await left(channel) });
    const fails = async () => ({ ok: false, code: 'failed', message: 'no' });
    for (let n = 0; n < 10; n += 1) {
      const got = await go(dir, 'o1', fails);
      assert.deepEqual(got.held.map((r) => [r.matter, r.clock]),
        [[`${channel}:p1`, true]]);
      await release(dir, 'o1', { matter: `${channel}:p1`, words: '',
        by: 'clock', clock: true });
      const kept = readKept(file);
      const [t] = kept.talks;
      // as every road does, the run that asks again names its job
      atHome(kept.talks, { file, job: 'o1' });
      assert.ok(t.turns.at(-1).reasked);
      assert.ok(!t.turns.some((u) => u.released));
      // the silent side again: held as before
      await settle(kept.talks, { id: t.id, channel, opener: t.asker,
        answerer: t.to, about: t.question, rule, have: silent, material,
        read: async () => LATER, again: async () => LATER,
        act: async () => LATER, save: () => keepJson(file, kept) });
      assert.ok(holds(kept.talks[0]));
      keepJson(file, kept);
    }
  });
}

test('a talk held on used-up makes, not on silence, is not the clock\'s',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clock-'));
    keepJson(path.join(dir, 'talks-p1.json'),
      [await heldTalk('copy-review:1')]);
    const got = await heldRoad(dir, 'o1', async () => ({ ok: false }));
    assert.deepEqual(got.held.map((r) => r.clock), [undefined]);
  });

test('a row that is no silent talk is never woken', async () => {
  const w = world({});
  let runs = 0;
  w.step(async () => {
    runs += 1;
    const row = heldRow({ order: 'WL-15', matter: 'makes-used',
      seat: 'copywriter', why: 'two makes are used', at: w.now() });
    fileHeld(w.order, row);
    throw Object.assign(new Error(row.why), { held: row });
  });
  assert.equal(await w.tickAt(0), 'held');
  for (const m of [10, 60, 360, 720, 5000]) await w.tickAt(m);
  assert.equal(runs, 1);
});

test('through the approval: ten clock rounds with a silent side buy no '
  + 'rework beyond the one made before the hold', async () => {
  const A = 'copy-deliverable';
  const root = new URL('..', import.meta.url).pathname;
  const matrix = loadApprovals(root);
  const org = read('org/org.json');
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'clock-')),
    'talks.json');
  const made = [];
  const ask = async (i) => {
    if (i.kind === 'answer') return { words: 'Mended.' };
    if (i.kind === 'review') return { verdict: 'return', reasons: ['No.'] };
    return { words: '' };
  };
  const run = async () => {
    const talks = fs.existsSync(file) ? readKept(file) : [];
    return approve({ artifact: A, matrix, ask, talks, order: 'J1',
      agents: org.agents.map((a) => a.id), work: () => 'v',
      rework: async () => made.push('rework'),
      save: () => keepJson(file, talks) }).catch((e) => e);
  };
  await run();
  const before = made.length;
  assert.ok(readKept(file).some(holds), 'held on the silence');
  for (let n = 0; n < 10; n += 1) {
    releaseFile(file, '', 'clock', A, [], true);
    await run();
  }
  assert.equal(made.length, before);
  assert.ok(readKept(file).some(holds));
});
