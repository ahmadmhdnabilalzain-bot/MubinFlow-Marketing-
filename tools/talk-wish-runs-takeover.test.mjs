// The wish check through the real job run (wish-runs-kit.mjs).
import assert from 'node:assert/strict';
import test from 'node:test';
import { world } from './lib/wish-runs-kit.mjs';

test('an Arabic-Indic digit is a number', async () => {
  const { wishAnswer } = await import('./lib/wish-judge.mjs');
  assert.deepEqual(wishAnswer('{"broken":[],"kept":["١","۲"]}', 2), []);
  assert.equal(wishAnswer('{"broken":[{"n":"١","why":"w"}]}', 1)[0].n, 1);
});

for (const change of ['the client adds a wish', 'the piece is mended']) {
  test(`${change}: the held talk is taken over, no row or talk is left`,
    async () => {
      let ready = false;
      const kept = change.includes('wish') ? '[1,2]' : '[1]';
      const x = await world(() => ({ text: ready
        ? `{"broken":[],"kept":${kept}}` : '{}' }), 'senior');
      await x.day(0, 120);
      assert.equal(x.rows().length, 1);
      ready = true;
      if (change.includes('wish')) await x.wish('No puns.');
      else {
        x.said.p1 = { ...x.said.p1, hashtags: ['#freshtoday'] };
        ready = false;
        const before = await x.alarms();
        await x.day(135, 500);
        ready = true;
        assert.equal((await x.alarms()).length, before.length);
      }
      await x.day(510, 3000);
      assert.equal((await x.piece('p1'))?.check, 'passed');
      assert.deepEqual(x.rows(), []);
      assert.deepEqual(x.open(), []);
    });
}
