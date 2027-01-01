// A silent manager is asked again by the clock, one asking a wake, the
// whole matter; after three wakes the manager above has it, up to the
// Managing Director, who stays asked. No count ends the talk, and no paid
// try is bought again.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test, { mock } from 'node:test';
import './lib/ts-load.mjs';
import { held, onNewWork, silent } from './lib/talk-ruling.mjs';
import { askerCheck } from './lib/talk-seat.mjs';
import { releaseFile } from './lib/talk-release.mjs';
import { LATER, settle } from './lib/talks.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';

const { roads } = JSON.parse(fs.readFileSync(new URL(
  '../org/talk-roads.json', import.meta.url), 'utf8'));
const FIRST = 'managing-director';

/** A talk ruled on by its manager, who says nothing until `w.say`. */
function world(channel, over = {}) {
  const w = { asked: [], say: {}, talks: [] };
  w.spec = { id: `${channel}:p1`, channel, opener: 'copywriter',
    answerer: 'graphic-designer', about: 'the heading', answer: 'the page',
    spent: true, read: async () => LATER, again: async () => LATER,
    act: async () => LATER, material: () => 'the whole page',
    have: async () => ({ confirmed: true, words: 'I have it.' }),
    rule: async (t) => { w.asked.push(t.ruler); return w.say; },
    ...over };
  w.run = () => settle(w.talks, w.spec).catch((e) => e);
  return w;
}

// A silence is counted once per time it was met: each wake has its own.
mock.timers.enable({ apis: ['Date'], now: Date.now() });

/** One wake of the order's clock, a minute on, and the run after it. */
async function wake(w) {
  mock.timers.tick(60_000);
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mgr-')),
    'talks.json');
  fs.writeFileSync(file, JSON.stringify(w.talks));
  releaseFile(file, '', 'clock', undefined, [], true);
  w.talks.splice(0, w.talks.length, ...JSON.parse(fs.readFileSync(file)));
  const before = w.asked.length;
  await w.run();
  return w.asked.slice(before);
}

/** Who was asked at each of `n` wakes. */
async function wakes(w, n) {
  const got = [];
  for (let i = 0; i < n; i += 1) got.push(await wake(w));
  return got;
}

for (const channel of Object.keys(roads)) {
  test(`${channel}: no ruling is asked again once a wake, then by the `
    + 'manager above, who rules it', async () => {
    const w = world(channel);
    await w.run();
    await w.run();
    assert.ok(silent(w.talks[0]));
    const first = w.talks[0].ruler;
    const got = await wakes(w, 4);
    assert.deepEqual(got.slice(0, 3), [[first], [first], [first]]);
    const up = w.talks[0].ruler;
    assert.deepEqual(got[3], [up]);
    if (first !== FIRST) assert.notEqual(up, first);
    w.say = { stands: true, words: 'Cut it.' };
    await wake(w);
    assert.ok(w.talks[0].turns.some((t) => t.kind === 'ruling'
      && t.by === w.talks[0].ruler && t.text === 'Cut it.'));
    assert.ok(!held(w.talks[0]));
  });
}

test('a silent Managing Director stays asked every wake, never ended by a '
  + 'count', async () => {
  const w = world('copy-review');
  await w.run();
  await w.run();
  const got = (await wakes(w, 20)).flat();
  assert.equal(got.length, 20);
  assert.deepEqual(got.slice(-8), Array(8).fill(FIRST));
  assert.equal(w.talks[0].ruler, FIRST);
  assert.notEqual(w.talks[0].state, 'confirmed');
  assert.ok(silent(w.talks[0]));
});

test('no answer to a question: the manager is asked that question again, '
  + 'once a wake, then the one above', async () => {
  let ruled = false;
  const w = world('copy-review', {
    have: async () => ({ confirmed: false, words: 'Which heading?' }),
    rule: async (t) => {
      if (!ruled) { ruled = true; return { stands: true, words: 'Cut.' }; }
      w.asked.push(t.ruler);
      return w.say;
    } });
  await w.run();
  await w.run();
  assert.ok(silent(w.talks[0]), 'held on the silent manager');
  const first = w.talks[0].ruler;
  const got = await wakes(w, 4);
  assert.deepEqual(got.slice(0, 3), [[first], [first], [first]]);
  assert.deepEqual(got[3], [w.talks[0].ruler]);
  w.spec.have = async () => ({ confirmed: true, words: 'I have it.' });
  w.say = { stands: true, words: 'The first one.' };
  await wake(w);
  assert.equal(w.talks[0].state, 'confirmed');
});

test('no answer on the new work: the manager is asked again once a wake, '
  + 'and the used makes stay used', async () => {
  let made = 0;
  let ruled = false;
  const work = onNewWork(() => made, async () => {}, { free: true });
  const act = Object.assign(async (order, t) => {
    made += 1;
    await askerCheck(t, async () => '{"settled":false,"words":"Wrong."}',
      {});
    return { nothing: true };
  }, { counted: true, free: work.free });
  const w = world('copy-review', { act,
    rule: async (t) => {
      if (!ruled) { ruled = true; return { stands: false, words: 'Mend.' }; }
      w.asked.push(t.ruler);
      return w.say;
    } });
  for (let n = 0; n < 8 && !w.asked.length; n += 1) await w.run();
  assert.ok(silent(w.talks[0]), 'held on the silent manager');
  const before = made;
  const first = w.talks[0].ruler;
  const got = await wakes(w, 4);
  assert.deepEqual(got.slice(0, 3), [[first], [first], [first]]);
  assert.deepEqual(got[3], [w.talks[0].ruler]);
  assert.equal(made, before);
});

test('a side\'s refusal that is not silence is not the clock\'s', () => {
  const t = { state: 'answered', turns: [{ by: 'copywriter', kind: 'event',
    text: 'copywriter still asks: why?', refusal: true }] };
  assert.equal(silent(t), false);
  assert.equal(held(t), true);
});

test('the website road asks its silent manager again when due, not before',
  async () => {
    const w = world('copy-review');
    await w.run();
    await w.run();
    const start = Date.parse(w.talks[0].turns.at(-1).at);
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mgr-')),
      'order.json');
    fs.writeFileSync(file, '{"job":"J1"}');
    const at = [];
    for (const m of [5, 11, 12, 59, 61, 361]) {
      const before = w.asked.length;
      await unfinished({ talks: w.talks, save: () => {}, order: 'J1',
        matter: 'p1', file, rule: w.spec.rule, have: w.spec.have,
        material: w.spec.material,
        at: () => new Date(start + m * 60_000).toISOString() })
        .catch((e) => { if (e.name !== 'TalkHeld') throw e; });
      if (w.asked.length > before) at.push(m);
    }
    assert.deepEqual(at, [11, 61, 361]);
  });
