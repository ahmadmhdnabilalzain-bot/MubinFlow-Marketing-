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
import { unsettled } from './lib/talk-state.mjs';
import { LATER, settle } from './lib/talks.mjs';
import { lifting } from './lib/had-testkit.mjs';
import { liftSeat } from './lib/talk-seats.mjs';

const T0 = Date.parse('2026-12-01T08:00:00Z');
const at = (m) => () => new Date(T0 + m * 60_000).toISOString();
const SILENT = '';
const YES = '{"settled":true,"words":"It is right now."}';
const NO = '{"settled":false,"words":"Still wrong."}';

function world(free = false) {
  const w = { made: 0, asks: 0, rules: 0, say: SILENT, talks: [] };
  const work = onNewWork(() => w.made, async () => { w.made += 1; },
    { free });
  const act = checked(work, (t) => askerCheck(t, async () => {
    w.asks += 1;
    return w.say;
  }, { work: w.made }));
  const spec = { id: 'copy-review:p1', channel: 'copy-review',
    opener: 'creative-director', answerer: 'copywriter', about: 'x',
    answer: 'y', spent: true, read: async () => LATER,
    again: async () => LATER, act, material: () => 'the page',
    have: async () => ({ confirmed: true, words: 'I have it.' }),
    lift: liftSeat(async (_seat, task) => lifting(task, 'light')),
    rule: async () => { w.rules += 1;
      return w.rules === 1 ? { stands: false, words: 'Mend it.' }
        : { stands: true, takeBack: true, words: 'It will do.' }; } };
  w.spec = spec;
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

/** A talk whose asker says no twice to free ruled work, so the manager is
 * asked again. `shown` is the work the manager is given; `answer` its second
 * word. */
async function toManager(shown, answer) {
  const w = world(true);
  w.say = NO;
  const asked = [];
  w.spec.material = () => shown(w);
  w.spec.rule = async (t) => {
    asked.push(t.answer);
    return asked.length === 1 ? { stands: false, words: 'Name the price.' }
      : answer;
  };
  for (let m = 0; m < 6 && asked.length < 2; m += 1) await w.run(m);
  // the side that said no confirms the new ruling after its wait
  await w.run(60);
  return { w, asked, t: w.talks[0] };
}

test('changed work: the manager is shown the ruling, old and new whole',
  async () => {
    const { asked, t } = await toManager((w) => (w.made
      ? 'Book now. AED 50.' : 'Book now.'),
    { takeBack: true, words: 'The price is there: AED 50.' });
    const q = asked.at(-1);
    for (const part of ['Name the price.', 'Book now.', 'Book now. AED 50.',
      'What changed', 'is what was asked there']) {
      assert.ok(q.includes(part), part);
    }
    assert.ok(!unsettled(t), 'passed on the manager\'s own words');
  });

test('asked anew, "stands" alone lifts nothing, changed work too',
  async () => {
    const { t } = await toManager((w) => `page ${w.made}`,
      { stands: true, words: 'It will do.' });
    assert.equal(t.stands, false);
    assert.ok(!t.acted);
  });

test('changed work only in marks: the manager is told which', async () => {
  const { asked } = await toManager((w) => (w.made
    ? 'Book now' : 'Book now!'), { stands: false, words: 'No price.' });
  assert.ok(asked.at(-1).includes('only these marks changed: removed "!"'));
});

test('changed work and no word that it is there: not passed', async () => {
  const { t } = await toManager((w) => `page ${w.made}`,
    { stands: true, words: '...' });
  assert.ok(unsettled(t));
  assert.ok(!t.acted);
});

test('unchanged work passes only on an express take-back', async () => {
  const kept = await toManager(() => 'the page',
    { takeBack: false, words: 'The price is still missing.' });
  const q = kept.asked.at(-1);
  for (const part of ['Name the price.', 'the work has not changed since',
    'do you take that ruling back']) assert.ok(q.includes(part), part);
  assert.ok(unsettled(kept.t), 'the first ruling stays in force');
  // "stands" lifts nothing here: only the take-back's own field does
  const read = await toManager(() => 'the page',
    { stands: true, words: 'No, I do not take it back.' });
  assert.ok(unsettled(read.t));
  const back = await toManager(() => 'the page', { takeBack: true,
    words: 'I take it back: the price is on the card beside it.' });
  assert.ok(!unsettled(back.t));
});

test('the work kept on a ruling holds no file bytes', async () => {
  const bytes = Buffer.alloc(4096, 7);
  const w = world();
  w.spec.material = () => ({ text: 'the page',
    files: [{ name: 'p.png', bytes }] });
  await w.run(0);
  const kept = JSON.stringify(w.talks);
  assert.ok(kept.includes('the page'), 'the text is kept whole');
  assert.ok(kept.includes('p.png'));
  // the bytes in no form, the points' own words included
  for (const form of ['7,7,7,7', bytes.toString('base64').slice(0, 64),
    '\\u0007\\u0007']) assert.ok(!kept.includes(form), form);
  // the clock's record of calls is no kept work
  const bare = JSON.stringify(w.talks, (k, v) => (k === 'points'
    || k === 'calls' ? undefined : v));
  assert.ok(bare.length < 2000, `kept ${bare.length} characters`);
});

test('silence never lifts a "does not stand"', async () => {
  const w = world();
  w.spec.material = () => 'the page';
  w.spec.act = checked(async () => {}, (t) => askerCheck(t, async () => {
    w.asks += 1;
    return w.say;
  }, { work: 0 }));
  await w.run(0);
  await w.asked([10, 60, 360]);
  await w.run(720);
  const [t] = w.talks;
  assert.equal(w.made, 0, 'nothing was made again');
  assert.ok(!t.acted, 'nobody passed the work');
  assert.ok(unsettled(t), 'the unchanged work went through on silence');
});
