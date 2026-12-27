// A designer that gives no answer is no try on the writer's words: they
// are kept, so the picture bought from them is not bought again.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { finishPost, pieceMade } from './lib/social-order-design.mjs';
import { noTry } from './lib/kept-try.mjs';
import { keptAnswer } from './lib/social-order-terms.mjs';

test('silences use up none of a kept answer', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kept-'));
  const file = path.join(dir, 'w.json');
  let asked = 0;
  const read = () => keptAnswer(file, { q: 1 }, async () => ++asked, 2);
  for (let n = 0; n < 8; n += 1) {
    assert.equal(await read(), 1);
    noTry(dir);
  }
  // a failure that is the words' own still asks for new ones
  for (let n = 0; n < 2; n += 1) await read();
  assert.equal(await read(), 2);
});

test('a silent designer is silence, never a failed design: asked once, '
  + 'no piece held', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mute-'));
  let asked = 0;
  const mute = async () => {
    asked += 1;
    throw Object.assign(new Error('designer did not answer'),
      { noAnswer: true });
  };
  const w = { kind: 'post', design: {} };
  for (const seam of [{ layout: mute, draw: mute }, { draw: mute }]) {
    asked = 0;
    await assert.rejects(pieceMade(() => finishPost({ id: 'p1', w,
      r: { bytes: 'x' }, dir, ...seam })), (e) => e.noAnswer === true);
    assert.equal(asked, 1);
  }
});
