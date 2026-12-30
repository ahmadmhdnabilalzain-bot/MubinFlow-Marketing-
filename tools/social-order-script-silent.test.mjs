// The script-first doors of the social order hand on what is no failed
// try (a silent seat, a refused key, a held ask) as it was thrown, so the
// job runner counts no try and asks again by its clock.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { approving } from './lib/social-approved-seams.mjs';
import { nextSeam } from './lib/social-order-next.mjs';
import { scriptSeams } from './lib/social-order-script.mjs';
import { accountFault, noAnswer } from './lib/seat-silence.mjs';

const make = (err, door) => scriptSeams({
  writeMonth: async () => { throw err; } })[door](
  'c', 'o', 2, '2026-12-01T09:00:00.000Z', undefined, undefined);

for (const door of ['makePlan', 'makeSet']) {
  const passed = [noAnswer('the writer gave no answer'),
    accountFault('the key was refused'),
    Object.assign(new Error('held'), { held: [] })];
  test(`${door}: silence, a refused key and a hold are thrown on`,
    async () => {
      for (const err of passed) {
        await assert.rejects(make(err, door), (e) => e === err);
      }
    });
  test(`${door}: a failure is still a failure`, async () => {
    assert.deepEqual(await make(new Error('not a plan'), door),
      { ok: false, message: 'not a plan' });
  });
}

test('makeNext: a refused key is thrown on, not a failed make',
  async () => {
    for (const err of [noAnswer('silent'), accountFault('refused')]) {
      const seam = nextSeam(async () => { throw err; }, undefined,
        (_o, _p, run) => run());
      await assert.rejects(seam.makeNext('c', 'o', 0, 'at', [],
        { count: 2 }), (e) => e === err);
    }
  });

test('the set whose video is made with it hands silence on', async () => {
  const err = noAnswer('the maker gave no answer');
  const set = approving({
    makeSet: async () => ({ ok: true, pieces: [{ id: 'p1', script: {} }] }),
    makeVideo: async () => { throw err; } });
  await assert.rejects(set.makeSet('c', 'o'), (e) => e === err);
});

test('the check of an edited script hands silence on', async () => {
  for (const err of [noAnswer('silent'), accountFault('refused')]) {
    const seams = scriptSeams({ written: () => ({ caption: 'x' }),
      briefOf: async () => ({}), catalogue: {},
      door: async () => { throw err; } });
    await assert.rejects(seams.checkScript('c', 'o', { id: 'p1' },
      'Warm bread at dawn'), (e) => e === err);
  }
});
