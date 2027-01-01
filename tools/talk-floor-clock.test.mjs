// The floor judge's talk comes back by the order's clock: the row says so,
// the silent seat is asked once more and nothing is said for a person, and
// its yes ends the hold.
import 'tsx';
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import {
  marketingTalkOpen, marketingTalkRule, marketingTalkRuler,
  marketingTalkUp,
} from '../packages/engine/src/marketing/index.ts';
import { marketingFloorTalk }
  from '../packages/marketing/src/marketing/services/talks-n-judge.ts';
import { holdRuled } from './lib/floor-hold.mjs';
import { world } from './lib/held-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { back, talkShelf } from './lib/talk-shelf.mjs';
import { pointed } from './lib/points-testkit.mjs';
import { keepJson } from './lib/talks.mjs';

const AT = '2026-12-06T09:00:00.000Z';
const ID = 'floor:logo';
const BOSS = marketingTalkRuler('creative-director', 'graphic-designer');
const SILENT = { takes: false, words: '' };
const HAD = async () => pointed('receipt',
  { confirmed: true, words: 'I have it.' });

/** A talk the manager ruled against, and its maker never took. */
async function unanswered(have = HAD) {
  const open = marketingTalkOpen({ id: ID, client: 'mubinflow-floor',
    channel: 'floor-judge', opener: 'creative-director',
    to: 'graphic-designer', question: 'The mark is crowded.' }, AT);
  const ruled = marketingTalkRule({ ...open, ruler: BOSS }, BOSS,
    'Open it up.', AT, false);
  assert.ok(ruled.ok, ruled.why);
  return marketingTalkUp(ruled.talk, { take: async () => SILENT,
    have },
  () => AT, () => {});
}

async function filed(have) {
  const w = world({});
  const out = path.join(w.jobs, 'internal', 'WL-15', 'floor',
    'logo.verdict.json');
  keepJson(out, { jobNumber: 'WL-15', talk: { id: ID },
    orderFile: w.order });
  const shelf = talkShelf(path.dirname(out));
  shelf.put(await unanswered(have));
  holdRuled({ out, job: 'WL-15', kind: 'logo', subject: 'the mark' },
    { id: ID });
  const rows = () => openRows(w.order, 'WL-15');
  const asked = [];
  const release = (reply) => releaseRow(w.order, 'WL-15',
    { matter: rows()[0].matter, words: '', by: 'clock', clock: true },
    { take: async (t) => { asked.push(t.to); return reply; } });
  return { rows, asked, release, order: w.order,
    talk: () => shelf.get(ID) };
}

test('the row of a silent maker is marked for the clock', async () => {
  const f = await filed();
  assert.equal(f.rows()[0].clock, true);
});

test('the clock asks the silent maker once, in nobody else\'s words',
  async (c) => {
    c.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const f = await filed();
    await f.release(SILENT);
    assert.deepEqual(f.asked, ['graphic-designer']);
    assert.ok(!f.talk().turns.some((x) => x.released));
    assert.equal(f.rows().length, 1);
    await f.release(SILENT);
    assert.equal(f.asked.length, 1, 'not before its time');
    assert.equal(f.rows().length, 1);
    c.mock.timers.tick(50 * 60_000);
    await f.release(SILENT);
    assert.equal(f.asked.length, 2);
    assert.equal(f.rows()[0].clock, true);
  });

test('the maker takes it: the hold ends and the row goes', async () => {
  const f = await filed();
  await f.release({ takes: true, words: 'I open it up.' });
  assert.deepEqual(f.asked, ['graphic-designer']);
  assert.deepEqual(f.rows(), []);
});

/** What the two seats say of a "stands": whether it lifts. */
const LIFTS = async () => ({ lifted: true, by: [], what: [] });
const REFUSES = async () => ({ lifted: false, why: 'a hard matter' });

/** Three refusals take it up; the manager then says nothing. */
async function muteRuler(lift = LIFTS) {
  const w = world({});
  const out = path.join(w.jobs, 'internal', 'WL-15', 'floor',
    'logo.verdict.json');
  const shelf = talkShelf(path.dirname(out));
  const asked = [];
  const seats = { rule: async (t) => { asked.push(t.ruler); return ''; },
    have: HAD,
    take: async () => ({ takes: true, words: 'I do it.' }),
    answer: async () => 'I changed it.', lift };
  // each round comes when the manager is next due: 10, then 60 minutes
  // after the first call; sooner it is not called at all
  let talk;
  for (const [n, minutes] of [[1, 0], [2, 10], [3, 60]]) {
    const at = new Date(Date.parse(AT) + minutes * 60_000).toISOString();
    talk = await marketingFloorTalk({ talks: shelf, seats }, { id: ID,
      maker: 'graphic-designer', open: 'Crowded.', words: 'Crowded.',
      made: `Version ${n}.`, version: `round ${n}`, at });
  }
  keepJson(out, { jobNumber: 'WL-15', talk, orderFile: w.order });
  holdRuled({ out, job: 'WL-15', kind: 'logo', subject: 'the mark' }, talk);
  const rows = () => openRows(w.order, 'WL-15');
  const clock = (ruling) => releaseRow(w.order, 'WL-15',
    { matter: rows()[0].matter, words: '', by: 'clock', clock: true },
    { ...seats, ...ruling && { rule: async (t) => {
      asked.push(t.ruler); return pointed('ruling', ruling); } } });
  return { rows, asked, clock, order: w.order, talk: () => shelf.get(ID) };
}

test('a manager silent mid-judging holds it, for the clock', async () => {
  const f = await muteRuler();
  assert.equal(f.rows()[0].clock, true);
  assert.equal(f.rows()[0].to, 'operations-manager');
});

test('nobody is above: the clock asks the same manager each time',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const f = await muteRuler();
    for (const n of [1, 2]) {
      // the manager's whole wait since its last call (6 h at most)
      t.mock.timers.tick(360 * 60_000);
      const before = f.asked.length;
      await f.clock();
      assert.equal(f.asked.length, before + 1, `asking ${n}`);
      assert.equal(f.rows().length, 1);
    }
    assert.ok(f.asked.every((x) => x === BOSS));
    // sooner than that it is not called, and nothing fails
    const asked = f.asked.length;
    await f.clock();
    assert.deepEqual([f.asked.length, f.rows().length], [asked, 1]);
    t.mock.timers.tick(360 * 60_000);
    await f.clock({ stands: true, words: 'It stands.' });
    assert.equal(f.talk().state, 'confirmed');
    assert.deepEqual(f.rows(), []);
  });

test('a "stands" the two seats do not lift keeps the row, and says why',
  async () => {
    const f = await muteRuler(REFUSES);
    await f.clock({ stands: true, words: 'It stands.' });
    assert.equal(f.talk().state, 'confirmed');
    assert.equal(f.rows().length, 1);
    assert.match(f.rows()[0].why, /a hard matter/);
    assert.doesNotMatch(f.rows()[0].why, /gave no ruling|opened no talk/);
  });

test('a maker silent on a ruling, 30 h: asked on the clock, one row',
  async (c) => {
    c.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const f = await filed();
    const first = f.talk().calls.at(-1);
    const at = (min) => new Date(Date.parse(first.at) + min * 60_000)
      .toISOString();
    let talk = f.talk();
    const asked = [];
    const come = back('WL-15', { take: async (t) => {
      asked.push(t.to); return SILENT; } });
    const times = [];
    for (let min = 0; min <= 30 * 60; min += 5) {
      const before = asked.length;
      c.mock.timers.setTime(Date.parse(at(min)));
      talk = await come(talk, at(min));
      if (asked.length > before) times.push(min);
    }
    assert.deepEqual(times, [10, 60, 360, 720, 1080, 1440, 1800]);
    assert.ok(asked.every((x) => x === 'graphic-designer'));
    assert.equal(f.rows().length, 1);
  });

// a side that says nothing on the ruling, or talks and never gives its
// points, leaves the talk unconfirmed: its row must not be lost
for (const [name, have] of [
  ['silent', async () => ({ confirmed: false, words: '' })],
  ['without its points', async () => ({ confirmed: true, words: 'I do.' })],
]) {
  test(`a side ${name} on a ruling keeps one row, for the clock`,
    async () => {
      const f = await filed(have);
      assert.notEqual(f.talk().state, 'confirmed');
      assert.equal(f.rows().length, 1);
      assert.equal(f.rows()[0].clock, true);
      // the clock asks the sides again; their yes ends the hold
      // a silent side is woken a tick: at most one tick a side
      for (let tick = 0; tick < 2 && f.rows().length; tick += 1) {
        await releaseRow(f.order, 'WL-15', { matter: f.rows()[0].matter,
          words: '', by: 'clock', clock: true }, { have: HAD,
          take: async () => ({ takes: true, words: 'I open it up.' }) });
      }
      assert.equal(f.talk().state, 'confirmed');
      assert.deepEqual(f.rows(), []);
    });
}

test('a person releases a side that never gave its points', async () => {
  const f = await filed(async () => ({ confirmed: true, words: 'I do.' }));
  await releaseRow(f.order, 'WL-15', { matter: f.rows()[0].matter,
    words: 'Ask them again.', by: 'account-manager' }, { have: HAD,
    take: async () => ({ takes: true, words: 'I open it up.' }) });
  assert.equal(f.talk().state, 'confirmed');
  assert.deepEqual(f.rows(), []);
});

test('a person releases and the manager still says nothing: one row',
  async () => {
    const f = await muteRuler();
    await releaseRow(f.order, 'WL-15', { matter: f.rows()[0].matter,
      words: 'Try again.', by: 'account-manager' }, { have: HAD,
      rule: async () => '', lift: LIFTS });
    assert.equal(f.rows().length, 1);
    assert.equal(f.rows()[0].clock, true);
  });
