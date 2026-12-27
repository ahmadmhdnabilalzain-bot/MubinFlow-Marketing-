// A bought picture that is deleted is not "never bought": the record of the
// buy holds it on one row, and the release of that row buys it once.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pictureSteps } from './lib/social-order-picture.mjs';
import { heldMake, releasePiece } from './lib/social-held.mjs';
import { openRows } from './lib/held-rows.mjs';

const PNG = Buffer.from('89504e470d0a1a0a0000000049454e44ae426082', 'hex');

test('a deleted bought post picture is held, then bought once', async () => {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kb-')),
    'a set  of pieces');
  let buys = 0;
  const steps = pictureSteps({ dir: () => dir, standIns: false,
    make: async () => { buys += 1; return { bytes: PNG, standIn: false }; },
    finish: async () => ({}) });
  const run = () => heldMake(dir, 'J-1', async () => {
    await steps.pictured({}, {}, 'p1', { kind: 'post', picture: 'a cup' });
    return { ok: true };
  });
  const shot = () => path.join(dir, fs.readdirSync(dir)
    .find((f) => /^p1-shot-.*\.png$/.test(f)));
  await run();
  const file = shot();
  fs.rmSync(file);
  for (let n = 0; n < 2; n += 1) {
    const got = await run();
    assert.equal(got.code, 'held');
    assert.equal(got.held.length, 1);
    assert.match(got.message, /releasing this row buys it once more/);
  }
  assert.equal(buys, 1);
  const [row] = openRows(path.join(dir, 'order.json'), 'J-1');
  const said = { matter: row.matter, words: 'Buy it again.',
    by: 'account-manager' };
  await releasePiece(dir, 'J-1', said);
  assert.equal((await run()).ok, true);
  assert.equal(buys, 2);
  fs.rmSync(file);
  await releasePiece(dir, 'J-1', said);
  await run();
  assert.equal(buys, 2, 'a release read twice buys once');
});
