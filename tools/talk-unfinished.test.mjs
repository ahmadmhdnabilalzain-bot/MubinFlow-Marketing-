// The talk on file is finished before anything is redone: only the missing
// confirmation is asked, bounded over all runs, and a held one holds.
import { jobTalks, lifting } from './lib/had-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { reopen } from './lib/talk-ruling.mjs';
import { LATER, settle } from './lib/talks.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';
import { liftSeat } from './lib/talk-seats.mjs';

const YES = { confirmed: true, words: 'I have it.' };
const rule = (stands) => async () => ({ stands, words: 'Cut it.' });
const silent = async () => ({ words: '' });
/** What was refused: a matter of colour. */
const FLAT = 'the heading colour is flat';
const lift = liftSeat(async (_seat, task) => lifting(task,
  { [FLAT]: 'colour' }));

/** A talk ruled on and never confirmed, as an earlier run left it. */
async function left({ stands = true, have = silent, spent = true } = {}) {
  const talks = jobTalks();
  await settle(talks, { id: 'copy-review:p1', channel: 'copy-review',
    opener: 'creative-director', answerer: 'copywriter',
    about: FLAT, answer: 'the page', spent, lift,
    read: async () => LATER, again: async () => LATER,
    material: () => 'the page',
    rule: rule(stands), have, act: async () => LATER });
  return talks;
}

const T0 = Date.now();
const atMinute = (n) => () => new Date(T0 + n * 60_000).toISOString();

/** One later run over `talks`, with every ask noted and the rows kept. */
function run(talks, have = silent, stands = true,
  { minute = 11, order = {} } = {}) {
  const asked = [];
  const done = unfinished({ talks, lift, channel: 'copy-review', order: 'J1',
    matter: 'p1', of: (t) => t.id.endsWith(':p1'), on: order,
    at: atMinute(minute),
    material: () => 'the page',
    rule: async (t) => { asked.push('rule'); return rule(stands)(t); },
    have: async (who) => { asked.push(who); return have(); } });
  return { done, asked, order,
    rows: () => (order.approvals ?? []).map((x) => x.matter) };
}

test('no talk, or a round still open: none, and nothing is asked',
  async () => {
    assert.equal(await run([]).done, 'none');
    const talks = jobTalks();
    await settle(talks, { id: 'copy-review:p1', channel: 'copy-review',
      opener: 'creative-director', answerer: 'copywriter',
      about: 'the heading', answer: 'the page',
      read: async () => ({ settled: false, words: 'No.' }),
      again: async () => LATER });
    const r = run(talks);
    assert.equal(await r.done, 'none');
    assert.deepEqual(r.asked, []);
  });

test('the confirmation that now comes closes the talk, it alone asked',
  async () => {
    const talks = await left();
    const r = run(talks, async () => YES);
    assert.equal(await r.done, 'closed');
    assert.deepEqual(r.asked, ['creative-director', 'copywriter']);
    assert.equal(talks[0].state, 'confirmed');
    assert.deepEqual(r.rows(), []);
  });

test('still silent: asked again after 10 minutes, 1 hour, then every 6; '
  + 'held once is one row however many runs', async () => {
  const talks = await left();
  const order = {};
  const asked = [];
  for (const minute of [0, 1, 11, 12, 13, 75, 76, 440, 441, 805]) {
    const r = run(talks, silent, true, { minute, order });
    await assert.rejects(r.done, (e) => e.name === 'TalkHeld'
      && /not confirmed/.test(e.message));
    assert.deepEqual(r.rows(), ['copy-review:p1']);
    if (r.asked.length) asked.push(minute);
  }
  assert.deepEqual(asked, [11, 75, 440, 805]);
});

test('a new answer waits out a silent side\'s time, then leaves no row',
  async () => {
    const talks = await left();
    const order = {};
    await assert.rejects(run(talks, silent, true, { minute: 0, order }).done);
    talks[0].turns.push({ by: 'copywriter', kind: 'answer', text: 'Cut.',
      at: atMinute(1)() });
    // new matter does not cut short the wait of a seat that said nothing
    const early = run(talks, async () => YES, true, { minute: 2, order });
    await assert.rejects(early.done, { name: 'TalkHeld' });
    assert.deepEqual(early.asked, []);
    const r = run(talks, async () => YES, true, { minute: 11, order });
    assert.equal(await r.done, 'closed');
    assert.ok(r.asked.length);
    assert.deepEqual(r.rows(), []);
  });

test('released through the alarm with a side still silent: held again, one '
  + 'row, no crash; released and confirmed: none', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unfinished-'));
  const file = path.join(dir, 'order.json');
  const talks = await left();
  const save = () => fs.writeFileSync(file, JSON.stringify({
    ...JSON.parse(fs.readFileSync(file, 'utf8')), talks }));
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J1', talks }));
  const rows = () => openRows(file, 'J1').map((x) => x.matter);
  const go = (minute, have) => unfinished({ talks, save, lift, file,
    order: 'J1',
    matter: 'p1', at: atMinute(minute),
    material: () => 'the page',
    rule: rule(true), have });
  const release = async () => {
    await releaseRow(file, 'J1', { matter: 'copy-review:p1',
      words: 'Ask again.', by: 'owner' }, {});
    talks.splice(0, talks.length,
      ...JSON.parse(fs.readFileSync(file, 'utf8')).talks);
  };
  await assert.rejects(go(0, silent), { name: 'TalkHeld' });
  assert.deepEqual(rows(), ['copy-review:p1']);
  await release();
  assert.deepEqual(rows(), []);
  await assert.rejects(go(1, silent), { name: 'TalkHeld' });
  assert.deepEqual(rows(), ['copy-review:p1']);
  await release();
  assert.equal(await go(2, async () => YES), 'closed');
  assert.deepEqual(rows(), []);
});

test('a ruling against the work, confirmed, is left for the maker: closed',
  async () => {
    const talks = await left({ stands: false });
    const r = run(talks, async () => YES, false);
    assert.equal(await r.done, 'closed');
    assert.equal(talks[0].acted, undefined);
  });

test('unruled work the asker never confirmed: only its yes is asked, from '
  + 'the shelf, and the talk is filed back', async () => {
  const talks = jobTalks();
  await settle(talks, { id: 'gate:p1', channel: 'gate',
    opener: 'creative-director', answerer: 'copywriter', about: 'x',
    answer: 'y', read: async () => LATER, again: async () => LATER });
  const kept = new Map([['gate:p1', talks[0]]]);
  const shelf = { get: (id) => kept.get(id), put: (t) => kept.set(t.id, t) };
  const asked = [];
  const got = await unfinished({ lift, shelf, id: 'gate:p1', order: 'J1',
    matter: 'p1', on: {},
    confirm: async (t) => { asked.push(t.asker); return YES; } });
  assert.equal(got, 'closed');
  assert.deepEqual(asked, ['creative-director']);
  assert.equal(kept.get('gate:p1').state, 'confirmed');
});

test('a ruled work whose tries are used is held with nothing asked',
  async () => {
    const talks = await left({ stands: false, have: async () => YES,
      spent: true });
    talks[0].turns.push(...['1', '2'].map(() => ({ by: 'copywriter',
      kind: 'event', text: 'A try at the ruled work begins.' })));
    const r = run(talks, async () => YES, false);
    await assert.rejects(r.done, { name: 'TalkHeld' });
    assert.deepEqual(r.asked, []);
  });

test('an asker silent on unruled work: held with a row, asked again in time',
  async () => {
    const talks = jobTalks();
    await settle(talks, { id: 'gate:p1', channel: 'gate',
      opener: 'creative-director', answerer: 'copywriter', about: 'x',
      answer: 'y', read: async () => LATER, again: async () => LATER });
    const order = {};
    let says = { words: '' };
    let asks = 0;
    const go = (minute) => unfinished({ lift, talks, order: 'J1', matter: 'p1',
      on: order, at: atMinute(minute),
      confirm: async () => { asks += 1; return says; } });
    await assert.rejects(go(0), { name: 'TalkHeld' });
    await assert.rejects(go(1), { name: 'TalkHeld' });
    // one call a pass, and none before the seat's next time
    assert.equal(asks, 1);
    assert.equal(order.approvals.length, 1);
    says = YES;
    assert.equal(await go(20), 'closed');
    assert.deepEqual(order.approvals, []);
  });

test('a caller whose save reads the talks again: no crash, held or closed',
  async () => {
    const talks = await left();
    // a second talk on the same piece: its place moves at the first save
    talks.push({ ...structuredClone(talks[0]), id: 'copy-gate:p1' });
    const save = () => talks.splice(0, talks.length,
      ...JSON.parse(JSON.stringify(talks)));
    const go = (minute, have) => unfinished({ talks, save, lift, order: 'J1',
      matter: 'p1', of: () => true, on: {}, at: atMinute(minute),
      material: () => 'the page',
      rule: rule(true), have });
    await assert.rejects(go(11, silent), { name: 'TalkHeld' });
    assert.equal(await go(90, async () => YES), 'closed');
    assert.deepEqual(talks.map((t) => t.state), ['confirmed', 'confirmed']);
  });

test('two released talks, a side still silent, a save that reads again: '
  + 'held again, no crash', async () => {
  const talks = await left();
  talks.push({ ...structuredClone(talks[0]), id: 'copy-gate:p1' });
  for (const t of talks) {
    t.turns.push({ by: 'owner', kind: 'event', text: 'Ask again.',
      at: atMinute(0)(), released: true });
    t.asks = {};
  }
  const save = () => talks.splice(0, talks.length,
    ...JSON.parse(JSON.stringify(talks)));
  const order = {};
  await assert.rejects(unfinished({ talks, save, lift, order: 'J1',
    matter: 'p1',
    of: () => true, on: order, at: atMinute(1),
    material: () => 'the page',
    rule: rule(true),
    have: silent }), { name: 'TalkHeld' });
  assert.equal(order.approvals.length, 2);
});

test('a run that died while asking again: the row is still releasable',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unfinished-'));
    const file = path.join(dir, 'order.json');
    const talks = await left();
    const save = () => fs.writeFileSync(file, JSON.stringify({
      ...JSON.parse(fs.readFileSync(file, 'utf8')), talks }));
    fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J1', talks }));
    const go = (minute, have) => unfinished({ talks, save, lift, order: 'J1',
      file, matter: 'p1', at: atMinute(minute),
      material: () => 'the page',
      rule: rule(true), have });
    await assert.rejects(go(0, silent), { name: 'TalkHeld' });
    const dies = async () => { throw new Error('the run dies'); };
    await assert.rejects(go(11, dies), /the run dies/);
    assert.equal(openRows(file, 'J1').length, 1);
    // the floor and the reopen command call this on the kept talk
    assert.ok(reopen(talks[0], 'Ask again.').turns.at(-1).released);
    await releaseRow(file, 'J1', { matter: 'copy-review:p1',
      words: 'Ask again.', by: 'owner' }, {});
    talks.splice(0, talks.length,
      ...JSON.parse(fs.readFileSync(file, 'utf8')).talks);
    assert.equal(await go(12, async () => YES), 'closed');
    assert.deepEqual(openRows(file, 'J1'), []);
  });

test('a door that gives no material resumes with the work filed on the talk',
  async () => {
    const talks = await left({ have: silent });
    const [t] = talks;
    t.turns = t.turns.filter((x) => x.kind !== 'ruling');
    delete t.answer;
    t.state = 'open';
    const seen = [];
    await unfinished({ lift, talks, channel: 'copy-review', order: 'J1',
      matter: 'p1', of: () => true, on: {}, at: atMinute(11), have: silent,
      rule: async (x) => { seen.push(x); return rule(true)(); } })
      .catch((e) => { if (e.name !== 'TalkHeld') throw e; });
    assert.equal(seen.length, 1, 'the manager was asked');
  });
