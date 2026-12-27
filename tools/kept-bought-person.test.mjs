// The set's one person, bought once: a deleted frame is held as bought, and
// the release of its row buys it once.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { peopleFrames, replacePerson }
  from './lib/social-order-design.mjs';
import { heldMake, releasePiece } from './lib/social-held.mjs';
import { openRows } from './lib/held-rows.mjs';

test('a deleted person frame is held, then bought once', async () => {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kp-')),
    'a set  of pieces');
  let buys = 0;
  const made = async () => { buys += 1;
    return { bytes: Buffer.from('frame'), standIn: false }; };
  const ws = [{ kind: 'post', picture: 'holding a cup of coffee',
    design: { people: { dress: 'smart-modest' } } }];
  const run = () => heldMake(dir, 'J-1', async () => ({ ok: true,
    f: await peopleFrames({ ws, business: 'Cafe', order: 'o1', job: 'J-1',
      dir, door: { make: made, edit: made } }) }));
  assert.equal((await run()).ok, true);
  const file = path.join(dir, 'set-person-o1.png');
  fs.rmSync(file);
  for (let n = 0; n < 2; n += 1) {
    const got = await run();
    assert.equal(got.code, 'held');
    assert.equal(got.held.length, 1);
  }
  assert.equal(buys, 1);
  const [row] = openRows(path.join(dir, 'order.json'), 'J-1');
  await releasePiece(dir, 'J-1', { matter: row.matter, words: 'Buy it.',
    by: 'account-manager' });
  assert.equal((await run()).ok, true);
  assert.equal(buys, 2);
  // a person replaced on purpose is cast anew, not held
  replacePerson(dir, 'o1');
  assert.equal((await run()).ok, true);
  assert.equal(buys, 3);
});
