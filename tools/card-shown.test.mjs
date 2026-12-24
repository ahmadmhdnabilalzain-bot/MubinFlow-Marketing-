// LEDGER 4nz on the card path: the whole set of cards shown is kept with
// the pick, by the one seam the command line and the app share.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { cardFiles, takeCardPick } from './lib/card-pick.mjs';
import { expandViaFlow } from './lib/card-expand-live.mjs';
import { runCardStep } from './lib/card-steps.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';
import { takeLockedPick } from './lib/pick-lock.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const AT = '2026-12-21T10:00:00+04:00';

async function shown() {
  const file = cardOrder({ client: 'acme' });
  const { deps } = standInDeps(file);
  await runCardStep('concept-cards', { file, deps, jobNumber: 'j' });
  await runCardStep('card-preview', { file, deps, jobNumber: 'j' });
  const all = read(cardFiles(file, 'x').cards).shown;
  return { file, all, id: all[1] };
}

/** The kept showing of the cards, and each card's picture mark. */
function assertKept(file, all, id) {
  const o = read(file);
  const e = o.shown.filter((s) => s.step === 'concept-card-pick');
  assert.equal(e.length, 1);
  assert.deepEqual(e[0].shown, all);
  assert.equal(e[0].picked, id);
  assert.deepEqual(o.ownerPick.shown.map((s) => s.id), all);
  assert.match(o.ownerPick.shown[1].picture, /^sha256:[0-9a-f]{64}$/);
}

const lock = (id, all, comments = '') => ({ pick: id,
  order: [id, ...all.filter((x) => x !== id)],
  comments, by: { name: 'Sara' }, lockedAt: AT });

test('a locked app pick keeps every card shown', async () => {
  const { file, all, id } = await shown();
  assert.equal(takeLockedPick(file, lock(id, all), AT).status, 'taken');
  assertKept(file, all, id);
});

test('the app expansion keeps the set and the client\'s words', async () => {
  const { file, all, id } = await shown();
  const o = read(file);
  fs.writeFileSync(file, JSON.stringify({ ...o,
    picks: [{ pick: id, comments: '  greener, please  ' }] }));
  await expandViaFlow({ pick: id, file, jobNumber: 'j' },
    { main: async () => undefined });
  assertKept(file, all, id);
  assert.equal(read(file).ownerPick.words, 'greener, please');
});

test('a card never shown is refused at the one seam', async () => {
  const { file } = await shown();
  const r = await expandViaFlow({ pick: 'card-zz', file, jobNumber: 'j' },
    { main: async () => assert.fail('no flow call') });
  assert.equal(r.ok, false);
  assert.match(r.message, /not shown/);
  assert.equal(read(file).ownerPick, undefined);
});

test('the command line keeps the same set', async () => {
  const { file, all, id } = await shown();
  const order = { ...read(file), judgeBy: 'owner' };
  const got = takeCardPick(order, file, { ids: [id], words: 'this one',
    fixes: {} }, 'owner', AT);
  assert.deepEqual(got.problems, []);
  assert.deepEqual(got.order.shown.at(-1).shown, all);
  assert.equal(path.basename(got.order.ownerPick.card.pictureFile),
    'preview.png');
});

test('another card locked in the app is refused', async () => {
  const { file, all, id } = await shown();
  assert.equal(takeLockedPick(file, lock(id, all), AT).status, 'taken');
  // the pick came from the command line: no app pick is on the order yet
  const o = { ...read(file), picks: undefined };
  fs.writeFileSync(file, JSON.stringify(o));
  const other = all.find((x) => x !== id);
  const r = takeLockedPick(file, lock(other, all), AT);
  assert.equal(r.status, 'refused');
  assert.match(r.problems.join('; '), /already picked/);
  assert.equal(read(file).picks, undefined);
});

test('the pick is the motion choice: nobody is asked after it', async () => {
  const { file, id } = await shown();
  const order = { ...read(file), judgeBy: 'owner' };
  const pick = (o) => takeCardPick(o, file, { ids: [id], words: 'this one',
    fixes: {} }, 'owner', AT).order.motion;
  assert.deepEqual([pick(order).motion, pick(order).from],
    ['live-3d', 'pick']);
  // what the client chose by themselves stands
  const own = { motion: 'film', by: { role: 'client' } };
  assert.deepEqual(pick({ ...order, motion: own }), own);
});
