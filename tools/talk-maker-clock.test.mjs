// A confirmed ruling the maker has not acted on comes back on the one clock
// (LEDGER 5dp). A try is a call that came back with an answer; two over all
// runs. Silence, a broken answer or a throw is an unanswered ask.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { sweepHeld } from './lib/held-sweep.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { onNewWork, Refused, reopen } from './lib/talk-ruling.mjs';
import { LATER, settle, talkProblems } from './lib/talks.mjs';

const T0 = Date.parse('2026-12-01T08:00:00Z');
const STEP = 5;
const iso = (m) => new Date(T0 + m * 60_000).toISOString();

/** `maker(minute)`: 'silent', 'no', 'same' or 'do'. */
function world(maker, free = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'maker-clock-'));
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, '{}');
  const w = { made: 0, calls: [], talks: [], minute: 0, order, dir };
  const act = onNewWork(() => w.made, async () => {
    w.calls.push(w.minute);
    const how = maker(w.minute);
    if (how === 'silent') throw new Error('no answer came');
    if (how === 'no') throw new Refused('I will not.');
    if (how === 'do') w.made += 1;
    return 'Here it is.';
  }, { free });
  w.spec = { id: 'copy-review:p1', channel: 'copy-review',
    opener: 'creative-director', answerer: 'copywriter', about: 'x',
    answer: 'y', spent: true, read: async () => LATER,
    again: async () => LATER, act, material: () => 'the page',
    have: async () => ({ confirmed: true, words: 'I have it.' }),
    rule: async () => ({ stands: false, words: 'Mend it.' }),
    save: () => fs.writeFileSync(path.join(dir, 'talks.json'),
      JSON.stringify(w.talks)) };
  w.run = async (m) => {
    w.minute = m;
    await settle(w.talks, w.spec, () => iso(m)).catch(() => {});
    w.spec.save();
    w.mark = sweepHeld(order, 'job-1');
  };
  w.rows = () => openRows(order, 'job-1');
  /** A run every five minutes, to `until`. */
  w.pass = async (until = 48 * 60) => {
    for (let m = w.minute; m <= until; m += STEP) await w.run(m);
  };
  return w;
}

test('a silent maker is asked on the clock, then acts: one make',
  async () => {
    const w = world((m) => (m < 100 ? 'silent' : 'do'));
    await w.pass();
    assert.deepEqual(w.calls, [0, 10, 60, 360]);
    assert.equal(w.made, 1);
    assert.ok(w.talks[0].acted);
  });

test('a maker silent for 48 hours: only the clock asks, one row',
  async () => {
    const w = world(() => 'silent');
    await w.pass();
    assert.deepEqual(w.calls, [0, 10, 60, 360, 720, 1080, 1440, 1800,
      2160, 2520, 2880]);
    assert.equal(w.rows().length, 1);
    assert.ok(w.mark(w.rows())[0].clock, 'the clock wakes its row');
  });

for (const [name, how] of [['refuses', 'no'],
  ['returns the same work', 'same']]) {
  test(`a maker that ${name} twice: two calls, no more, one row`,
    async () => {
      const w = world(() => how);
      await w.pass();
      assert.equal(w.calls.length, 2);
      assert.equal(w.rows().length, 1);
      assert.match(w.rows()[0].why, /Mend it\./);
      assert.ok(!w.mark(w.rows())[0].clock, 'no further wake');
    });
}

test('a paid make that throws twice: two calls, one row that says so',
  async () => {
    const w = world(() => 'silent', false);
    await w.pass();
    assert.equal(w.calls.length, 2);
    assert.equal(w.rows().length, 1);
    assert.match(talkProblems(w.talks)[0], /tried twice, nothing came back/);
  });

test('a maker that refuses is not said to have sent nothing', async () => {
  const w = world(() => 'no', false);
  await w.pass(60);
  assert.doesNotMatch(talkProblems(w.talks)[0], /nothing came back/);
});

test('the order clock wakes a silent maker\'s row', async () => {
  const w = world((m) => (m ? 'do' : 'silent'));
  await w.run(0);
  const [row] = w.mark(w.rows());
  assert.ok(row.clock, 'the clock wakes its row');
  await releaseRow(w.order, 'job-1', { matter: row.matter, words: 'clock',
    by: 'account-manager', clock: true });
  w.talks = JSON.parse(fs.readFileSync(path.join(w.dir, 'talks.json')));
  // a minute on: not yet due by the talk's own times, woken by the row
  await w.run(1);
  assert.deepEqual(w.calls, [0, 1]);
  assert.equal(w.made, 1);
});

test('a release after both tries buys exactly one more', async () => {
  const w = world(() => 'no');
  await w.pass(60);
  w.talks[0] = reopen(w.talks[0], 'Try once more.');
  await w.pass(48 * 60);
  assert.equal(w.calls.length, 3);
});
