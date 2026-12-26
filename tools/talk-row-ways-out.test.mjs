// Every reason on a held row has a way out: the talk's goes when the talk
// closes, a road's when its road takes it back or a person releases it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileHeld, rowGone } from './lib/held-file.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { atHome, fromList } from './lib/talk-home.mjs';
import { rowClosed, talkRow } from './lib/talk-row.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';

const ID = 'J-1/a';
const talk = { id: ID, channel: 'direction', turns: [], to: 'copywriter',
  asker: 'creative-director', state: 'open' };
const said = { matter: ID, words: 'go on', by: 'person' };

function world(...reasons) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ways-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{"jobNumber":"J-1"}');
  const talks = atHome([talk], { file, job: 'J-1' });
  fromList(talks, talk);
  const file1 = { door: () => talkRow(talk),
    step: () => fileHeld(file, { order: 'J-1', matter: ID, talk: ID,
      owner: 'talk', seat: 'copywriter', why: 'the talk refuses it' }),
    road: () => fileHeld(file, { order: 'J-1', matter: ID,
      seat: 'web-developer', why: 'no build is left' }) };
  reasons.forEach((r) => file1[r]());
  const rows = () => JSON.parse(fs.readFileSync(file, 'utf8')).approvals
    ?? [];
  return { file, rows };
}

const CLOSE = {
  door: () => rowClosed(talk),
  // the step's own talk closed: the road's next look drops its reason
  step: (w) => unfinished({ talks: [{ ...talk, state: 'confirmed' }],
    file: w.file, order: 'J-1', matter: 'a', of: () => true }),
  road: (w) => rowGone(w.file, ID),
};

for (const [kind, close] of Object.entries(CLOSE)) {
  test(`${kind}: its owner's close takes it`, async () => {
    const w = world(kind);
    await close(w);
    assert.deepEqual(w.rows(), []);
  });
  test(`${kind}: a person's release takes it`, async () => {
    const w = world(kind);
    await releaseRow(w.file, 'J-1', said);
    assert.deepEqual(w.rows(), []);
  });
}

test('all three on one row: each way out leaves nothing behind', async () => {
  const w = world('door', 'step', 'road');
  assert.equal(w.rows().length, 1);
  await releaseRow(w.file, 'J-1', said);
  assert.match(w.rows()[0].why, /^No build is left\.$/);
  await releaseRow(w.file, 'J-1', said);
  assert.deepEqual(w.rows(), []);
});
