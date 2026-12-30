// The script-first doors of the social order hand on what is no failed
// try (a silent seat, a refused key, a held ask) as it was thrown, so the
// job runner counts no try and asks again by its clock.
import assert from 'node:assert/strict';
import { test } from 'node:test';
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
