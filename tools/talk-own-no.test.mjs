// A road's check may say no of itself, with nothing asked of the checker
// (a gate's fault). Work kept since a silence is read by that no: the talk
// goes on to a new try, and one run never reads the same work again.
import assert from 'node:assert/strict';
import test from 'node:test';
import { confirmed, walk } from './talk-silences-testkit.mjs';

test('the road\'s own no reads the kept work, once', async (t) => {
  let own = 0;
  const w = walk(t, () => 'mute', 'Keep it warm.', true, undefined,
    confirmed(), undefined, () => {
      // the first check reaches the silent checker, the rest stop at a gate
      if (w.seen.checks === 0) return false;
      assert.ok((own += 1) < 6, 'the same work is read over and over');
      return true;
    });
  await w.run(0);
  await w.run(400);
  assert.ok(own >= 1 && own < 6, `${own} readings`);
  assert.ok(w.seen.made >= 2, 'a new try follows');
});
