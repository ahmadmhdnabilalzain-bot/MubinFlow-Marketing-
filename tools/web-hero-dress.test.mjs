// hero.ts build() (follow-ups 6, item 6): when dress() throws, the
// stage already made is disposed before the error goes on, so a failed
// grade leaves no scene, texture or model behind.
import test from 'node:test';
import assert from 'node:assert/strict';
import { withStage } from './lib/web-runtime/media/dress.ts';

const stage = () => { const s = { gone: 0, dispose() { s.gone++; } };
  return s; };

test('a dress that throws disposes the stage once and rethrows',
  async () => {
    const s = stage();
    await assert.rejects(withStage(async () => s, () => {
      throw new Error('no grade');
    }), /no grade/);
    assert.equal(s.gone, 1);
  });

test('a dress that rejects disposes the stage too', async () => {
  const s = stage();
  await assert.rejects(withStage(async () => s, async () => {
    throw new Error('late');
  }), /late/);
  assert.equal(s.gone, 1);
});

test('a dress that works keeps the stage', async () => {
  const s = stage();
  const r = await withStage(async () => s, async () => 'fx');
  assert.equal(r.fx, 'fx');
  assert.equal(r.st, s);
  assert.equal(s.gone, 0);
});
