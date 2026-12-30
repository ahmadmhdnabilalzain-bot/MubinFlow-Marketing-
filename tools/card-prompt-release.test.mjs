// A card whose picture prompt the second reading refuses twice is held
// with nothing bought. One go-on has the writer asked anew, once, with
// the refusal's points and the person's words; a yes buys one picture,
// a no holds it again with the same one row. Stand-ins only.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { runCardStep } from './lib/card-steps.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';
import { standInWriter } from './lib/card-prompt-write.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { openRows } from './lib/held-rows.mjs';

const JOB = 'job-1';

/** `refuses(q, n)`: the second reading of the first card gives nothing. */
async function held(refuses) {
  const file = cardOrder();
  process.env.MF_JOBS_ROOT = path.dirname(file);
  const { deps, calls } = standInDeps(file);
  const writes = [], bad = { on: true, card: null, throws: 0, silent: 0 };
  deps.ask = ((base) => (q) => {
    if (!q.prompting) return base(q);
    bad.card ??= q.card;
    if (q.card !== bad.card) return standInWriter(q);
    if (q.prompting === 'write') {
      writes.push(q.task);
      if (bad.throws > 0) { bad.throws -= 1; throw new Error('away'); }
      if (bad.silent > 0) {
        bad.silent -= 1;
        return { callId: 'w', costUsd: 0, text: '' };
      }
    }
    return q.prompting === 'review' && bad.on
      ? { callId: 'r', costUsd: 0, text: 'not this one' } : standInWriter(q);
  })(deps.ask);
  const image = deps.image, door = { unsent: 0 };
  deps.image = (a) => {
    if (door.unsent > 0) {
      door.unsent -= 1;
      throw Object.assign(new Error('not sent'), { state: 'unsent' });
    }
    return image(a);
  };
  const step = (name) => runCardStep(name, { file, deps, jobNumber: JOB });
  assert.equal((await step('concept-cards')).ok, true);
  const run = async (n = 3) => {
    let last;
    for (let i = 0; i < n; i += 1) last = await step('card-preview');
    return last;
  };
  await run();
  const images = () => calls.filter((c) => c === 'image').length;
  // the other cards' pictures: the held one has none
  const before = images();
  const rows = () => openRows(file, JOB)
    .filter((r) => /card-preview/.test(r.matter));
  const goOn = (words = '') => releaseRow(file, JOB,
    { matter: rows()[0].matter, words, by: 'account-manager' });
  return { file, run, images, before, rows, writes, bad, door, goOn };
}

test('a go-on asks the writer anew and buys one picture a card', async () => {
  const c = await held();
  assert.equal(c.rows().length, 1, JSON.stringify(c.rows()));
  const asked = c.writes.length;
  c.bad.on = false;
  await c.goOn('Set the lettering larger.');
  const out = await c.run();
  assert.equal(c.writes.length, asked + 1);
  assert.match(c.writes.at(-1), /Set the lettering larger\./);
  assert.match(c.writes.at(-1), /the second reading gave no answer/);
  assert.equal(c.images(), c.before + 1);
  assert.equal(out.ok, true, out.message);
  assert.equal(c.rows().length, 0);
});

test('a go-on in the same words as the last asks anew too', async () => {
  const c = await held();
  const asked = c.writes.length;
  c.bad.on = false;
  await c.goOn('Go on.');
  await c.run();
  assert.equal(c.writes.length, asked + 1);
  assert.equal(c.images(), c.before + 1);
});

test('refused again: held again, one row, nothing bought', async () => {
  const c = await held();
  const asked = c.writes.length;
  await c.goOn('Larger.');
  await c.run();
  // the writer's one more write and its one retry on faults
  assert.equal(c.writes.length, asked + 2);
  assert.equal(c.images(), c.before);
  assert.equal(c.rows().length, 1, JSON.stringify(c.rows()));
  const once = c.writes.length;
  await c.run();
  assert.equal(c.writes.length, once);
  // a second go-on is a new asking
  c.bad.on = false;
  await c.goOn('Larger.');
  await c.run();
  assert.equal(c.images(), c.before + 1);
});

test('a writer that throws once is asked again by itself', async () => {
  const c = await held();
  c.bad.on = false;
  c.bad.throws = 1;
  await c.goOn('Larger.');
  await c.run();
  assert.equal(c.images(), c.before + 1);
  assert.match(c.writes.at(-1), /Larger\./);
});

test('a writer silent once is asked again by itself', async () => {
  const c = await held();
  c.bad.on = false;
  c.bad.silent = 1;
  await c.goOn('Larger.');
  await c.run();
  assert.equal(c.images(), c.before + 1);
  assert.equal(c.rows().length, 0);
});

test('a cut at the buy keeps the press and gives no second', async () => {
  const c = await held();
  c.bad.on = false;
  c.door.unsent = 1;
  await c.goOn('Larger.');
  await c.run(6);
  assert.equal(c.images(), c.before + 1);
  assert.equal(c.rows().length, 0);
});

test('the run after a refused release has one open row', async () => {
  const c = await held();
  await c.goOn('Larger.');
  await c.run(6);
  assert.equal(c.rows().length, 1, JSON.stringify(c.rows()));
  assert.equal(c.images(), c.before);
});
