// A reading that cannot be read is read again on the same picture; no
// picture is bought for it, in this run or the next. Stand-ins only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { runCardStep } from './lib/card-steps.mjs';
import { changeRows, openRows } from './lib/held-rows.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';

const step = (file, name, deps) => runCardStep(name, { file, deps,
  jobNumber: 'job-1' });

/** Five cards; the reader of one answers nonsense `times` times. */
async function spoiled(times) {
  const file = cardOrder();
  const { deps, calls } = standInDeps(file);
  await step(file, 'concept-cards', deps);
  const real = deps.ask;
  let card = null;
  const bad = [];
  deps.ask = async (q) => {
    if (!q.card || q.prompting) return real(q);
    card ??= q.card;
    if (q.card !== card || bad.length >= times) return real(q);
    bad.push(q.card);
    return { text: 'The picture looks fine to me.', costUsd: 0.01 };
  };
  const images = () => calls.filter((c) => c === 'image').length;
  return { file, deps, images, bad, id: () => card };
}

test('an unreadable reading is read again, not bought again', async () => {
  const t = await spoiled(1);
  const r = await step(t.file, 'card-preview', t.deps);
  assert.equal(r.ok, true, r.message);
  assert.equal(t.images(), 5);
});

test('still unreadable, the next run reads the kept picture', async () => {
  const t = await spoiled(3);
  const held = await step(t.file, 'card-preview', t.deps);
  assert.equal(held.ok, false);
  assert.match(held.message, /no readable answer/);
  assert.deepEqual(openRows(t.file, 'job-1').map((r) => r.clock), [true]);
  // the clock releases the row: the next run reads the kept picture
  changeRows(t.file, 'job-1', openRows(t.file, 'job-1')[0].matter,
    () => null);
  assert.equal(t.images(), 5);
  const raw = path.join(path.dirname(t.file), 'docs', 'card-preview',
    t.id(), 'unread.txt');
  assert.match(fs.readFileSync(raw, 'utf8'), /looks fine to me/);
  const r = await step(t.file, 'card-preview', t.deps);
  assert.equal(r.ok, true, r.message);
  assert.equal(t.images(), 5);
});
