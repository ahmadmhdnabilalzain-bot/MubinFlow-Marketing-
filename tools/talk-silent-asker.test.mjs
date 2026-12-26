// An asker who says nothing about new work on a ruling is a silent seat
// like any other (LEDGER 5dp): woken by the common clock, asked about the
// same work with no new make; after three wakes the manager has it. A no
// is never lifted.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';
import { onNewWork, silent } from './lib/talk-ruling.mjs';
import { askerCheck, checked } from './lib/talk-seat.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';
import { LATER, settle } from './lib/talks.mjs';

const T0 = Date.parse('2026-12-01T08:00:00Z');
const at = (m) => () => new Date(T0 + m * 60_000).toISOString();
const SILENT = '';
const YES = '{"settled":true,"words":"It is right now."}';
const NO = '{"settled":false,"words":"Still wrong."}';

function world() {
  const w = { made: 0, asks: 0, rules: 0, say: SILENT, talks: [] };
  const work = onNewWork(() => w.made, async () => { w.made += 1; });
  const act = checked(work, (t) => askerCheck(t, async () => {
    w.asks += 1;
    return w.say;
  }, { work: w.made }));
  const spec = { id: 'copy-review:p1', channel: 'copy-review',
    opener: 'creative-director', answerer: 'copywriter', about: 'x',
    answer: 'y', spent: true, read: async () => LATER,
    again: async () => LATER, act, material: () => 'the page',
    have: async () => ({ confirmed: true, words: 'I have it.' }),
    rule: async () => { w.rules += 1;
      return w.rules === 1 ? { stands: false, words: 'Mend it.' }
        : { stands: true, words: 'It will do.' }; } };
  w.run = (m) => settle(w.talks, spec, at(m)).catch((e) => e);
  /** The minutes at which a run asked the asker. */
  w.asked = async (minutes) => {
    const got = [];
    for (const m of minutes) {
      const was = w.asks;
      await w.run(m);
      if (w.asks > was) got.push(m);
    }
    return got;
  };
  return w;
}

test('woken at 10, 60 and 360 minutes; the same work, no new make',
  async () => {
    const w = world();
    await w.run(0);
    assert.equal(w.made, 1);
    assert.ok(silent(w.talks[0]), 'marked for the clock');
    const before = w.asks;
    const turns = w.talks[0].turns.length;
    assert.deepEqual(await w.asked([5, 9]), []);
    assert.equal(w.talks[0].turns.length, turns, 'no turn between wakes');
    assert.deepEqual(await w.asked([10, 30, 60, 100]), [10, 60]);
    assert.equal(w.asks - before, 2, 'one asking a wake');
    assert.equal(w.made, 1);
    w.say = YES;
    await w.run(360);
    assert.ok(w.talks[0].acted, 'the answer at a wake is the act');
    assert.equal(w.made, 1);
  });

test('three silent wakes and the manager above has it', async () => {
  const w = world();
  await w.run(0);
  await w.asked([10, 60, 360]);
  const rules = w.rules;
  await w.run(720);
  assert.equal(w.rules, rules + 1, 'the manager is asked');
  assert.equal(w.made, 1);
  assert.ok(!silent(w.talks[0]), 'ruled: no longer the asker\'s silence');
});

test('a no said at a wake is never lifted', async () => {
  const w = world();
  await w.run(0);
  w.say = NO;
  await w.run(10);
  assert.ok(!w.talks[0].acted);
  assert.ok(!silent(w.talks[0]));
  assert.ok(w.talks[0].turns.some((x) => x.text === 'Still wrong.'
    && x.refusal));
});

test('a caller that keeps no work to ask about again files it unmet',
  async () => {
    const w = world();
    const own = onNewWork(() => 1, async () => {});
    const act = Object.assign(async (order, t) => {
      await own(order, t);
      await askerCheck(t, async () => SILENT, {});
      return { nothing: true };
    }, { counted: true });
    await w.run(0);
    w.talks.length = 0;
    await settle(w.talks, { id: 'copy-review:p2', channel: 'copy-review',
      opener: 'creative-director', answerer: 'copywriter', about: 'x',
      answer: 'y', spent: true, read: async () => LATER,
      again: async () => LATER, act, material: () => 'the page',
      have: async () => ({ confirmed: true, words: 'I have it.' }),
      rule: async () => ({ stands: false, words: 'Mend it.' }) }, at(0))
      .catch((e) => e);
    const last = w.talks[0].turns.at(-1);
    assert.notEqual(last.by, 'creative-director',
      'what came of the ruling is filed after the silence');
  });

test('after unfinished() takes the wake, the real caller asks in that run',
  async () => {
    const w = world();
    await w.run(0);
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'asker-')),
      'order.json');
    fs.writeFileSync(file, '{"jobNumber":"j1"}');
    const sweep = (m) => unfinished({ talks: w.talks, order: 'j1',
      matter: 'p1', channel: 'copy-review', file, at: at(m),
      rule: async () => LATER, have: async () => LATER }).catch((e) => e);
    const rows = () => JSON.parse(fs.readFileSync(file)).approvals ?? [];
    assert.equal((await sweep(5)).name, 'TalkHeld', 'held until due');
    assert.equal(rows().length, 1);
    const before = w.asks;
    assert.equal(await sweep(10), 'closed');
    w.say = YES;
    await w.run(10);
    assert.equal(w.asks - before, 1);
    assert.ok(w.talks[0].acted);
    assert.equal(w.made, 1);
  });
