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

test('a make that throws once, then acts: two calls, one make', async () => {
  const w = world((m) => (m ? 'do' : 'silent'));
  await w.pass(60);
  assert.equal(w.calls.length, 2);
  assert.equal(w.made, 1);
  assert.ok(w.talks[0].acted);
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

for (const free of [false, true]) {
  test(`a make that keeps throwing (free: ${free}): no try, asked on the `
    + 'clock, one row', async () => {
    const w = world(() => 'silent', free);
    await w.pass();
    assert.deepEqual(w.calls.slice(0, 4), [0, 10, 60, 360]);
    assert.ok(w.calls.at(-1) >= 24 * 60, `asked at ${w.calls}`);
    assert.equal(w.rows().length, 1);
    assert.equal(w.made, 0);
  });
}

test('a maker that refuses is not said to have sent nothing', async () => {
  const w = world(() => 'no', false);
  await w.pass(60);
  assert.doesNotMatch(talkProblems(w.talks)[0], /nothing came back/);
});

test('the order clock wakes the row of a maker with a try left', async () => {
  const w = world((m) => (m ? 'do' : 'silent'));
  await w.run(0);
  const [row] = w.mark(w.rows());
  assert.ok(row.clock, 'the clock wakes its row');
  await releaseRow(w.order, 'job-1', { matter: row.matter, words: 'clock',
    by: 'account-manager', clock: true });
  w.talks = JSON.parse(fs.readFileSync(path.join(w.dir, 'talks.json')));
  // the clock's first time: ten minutes on
  await w.run(10);
  assert.deepEqual(w.calls, [0, 10]);
  assert.equal(w.made, 1);
});

test('a release after two refusals buys one take; refused, held at once;'
  + ' another release, one more', async () => {
  const w = world(() => 'no');
  await w.pass(60);
  for (const calls of [3, 4]) {
    w.talks[0] = reopen(w.talks[0], 'Try once more.');
    await w.pass(w.minute + 24 * 60);
    assert.equal(w.calls.length, calls);
    assert.equal(w.rows().length, 1);
    assert.ok(!w.mark(w.rows())[0].clock, 'no further wake');
    assert.match(talkProblems(w.talks)[0], /try 1: .*try 3: /);
  }
});
