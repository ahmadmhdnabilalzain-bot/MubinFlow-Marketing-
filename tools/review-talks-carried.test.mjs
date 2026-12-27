// The faults held on a picked direction go to the designer as a talk the
// director confirms, and one that still stands goes up to the manager.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clearCarried } from './lib/app-look/carried.mjs';
import { had, lifting, toTalk } from './lib/had-testkit.mjs';
import { FORM } from './lib/talk-say.mjs';
import { HOLDS, upSeats } from './lib/talk-seats.mjs';
import { noes } from './lib/talk-standin.mjs';

/** A clipped picture is a fault of the crop. */
const CLIPPED = { 'It is still clipped': 'crop' };
const seats = () => upSeats(async (_role, task) => lifting(task, CLIPPED)
  ?? (task.startsWith(HOLDS)
  ? noes(task, 'It is still clipped.') : task.includes(FORM.confirm)
  ? '{"settled":true,"words":"It reads whole now."}'
  : /"stands"/.test(task) ? toTalk(task, 'It stays held.')
    : had('Understood.')));
const run = (talks, look, remake = async () => {}) => clearCarried(
  ['clipped'], { id: 'APP-1/held/x', look, remake, talks,
    save: () => {}, up: seats() });

test('a held fault is a talk the director confirms', async () => {
  const talks = [];
  let n = 0;
  await run(talks, async () => ((n += 1) === 1 ? ['clipped'] : []));
  assert.equal(talks.length, 1);
  assert.equal(talks[0].asker, 'creative-director');
  assert.equal(talks[0].to, 'graphic-designer');
  assert.equal(talks[0].state, 'confirmed');
  assert.equal(talks[0].turns.at(-1).by, 'creative-director');
});

test('a held fault that stays goes to the manager and stops the order',
  async () => {
    const talks = [];
    await assert.rejects(run(talks, async () => ['clipped']),
      /still stands/);
    assert.equal(talks[0].state, 'confirmed');
    assert.ok(talks[0].turns.some((x) => x.kind === 'ruling'
      && x.by === 'managing-director'));
  });
