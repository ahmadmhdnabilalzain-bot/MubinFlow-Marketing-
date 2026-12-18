// The capture must not hand a frozen piece to the judge (unit
// w-effects-fix-5): three identical frames are retried, then fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import { allSame, untilMoving } from './lib/effects-shoot.mjs';

const A = Buffer.from('a');
const B = Buffer.from('b');

test('allSame sees identical and different frames', () => {
  assert.equal(allSame([A, A, A]), true);
  assert.equal(allSame([A, A, B]), false);
});

test('a frozen first take is retried until the frames differ', async () => {
  const takes = [[A, A, A], [A, B, A]];
  let n = 0;
  const got = await untilMoving(async () => takes[n++]);
  assert.equal(n, 2);
  assert.deepEqual(got, [A, B, A]);
});

test('frames that never change fail loudly', async () => {
  let n = 0;
  await assert.rejects(untilMoving(async () => { n++; return [A, A, A]; },
    3), /did not change in 3 tries/);
  assert.equal(n, 3);
});
