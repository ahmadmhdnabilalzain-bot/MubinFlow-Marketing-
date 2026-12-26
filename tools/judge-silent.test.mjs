// The judges that passed an answer which judged nothing: each is run on
// such answers, through its own road, and none may pass.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { directorReview } from './lib/app-look/review.mjs';
import { contextOf } from './lib/app-look/seat.mjs';
import { parseRead } from './lib/card-preview-read.mjs';
import { readSheetCheck, sheetTalk } from './lib/document-sheet-talk.mjs';
import { askRead } from './lib/unread-ask.mjs';

const JUDGED_NOTHING = ['{}', '{"error":"cannot see the pictures"}',
  '{"faults":"cut off at the top"}', '{"faults":{"x":"cut off"}}',
  '{"problems":{"a":["cut off"],"b":[]}}', '[]', '', '"..."'];

function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'js-'));
  return { dir, file: path.join(dir, 'order.json') };
}
const rows = (dir) => {
  const file = path.join(dir, 'people', 'held.json');
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
};

test('app-look: three unread answers hold the step on the clock', async () => {
  for (const text of JUDGED_NOTHING) {
    const { dir, file } = order();
    let asked = 0;
    const ask = async () => { asked += 1; return { text }; };
    const ctx = contextOf(file, { job: 'APP-1' }, { ask });
    const run = () => directorReview(ctx, { step: 'screens-1',
      ids: ['a', 'b'], what: 'w', files: [], ask: 'fit?' });
    await assert.rejects(run, /no readable answer/, text);
    assert.equal(asked, 3, text);
    assert.equal(rows(dir).length, 1, text);
    assert.equal(rows(dir)[0].clock, true);
    // woken, it asks once, stays one row, and files nothing
    await assert.rejects(run, /no readable answer/, text);
    assert.equal(asked, 4, text);
    assert.equal(rows(dir).length, 1, text);
  }
});

test('app-look: a readable answer after the hold lifts the row', async () => {
  const { dir, file } = order();
  let text = '{}';
  const ctx = contextOf(file, { job: 'APP-1' },
    { ask: async () => ({ text }) });
  const run = () => directorReview(ctx, { step: 'screens-1', ids: ['a'],
    what: 'w', files: [], ask: 'fit?' });
  await assert.rejects(run);
  text = '{"faults":{"a":[]}}';
  assert.deepEqual(await run(), { a: [] });
  assert.deepEqual(rows(dir), []);
});

test('the document sheet: an unread check confirms nothing', async () => {
  const bad = ['{}', '{"error":"I could not read the document"}',
    '{"lost":"the price","wrong":[]}', '{"lost":[],"wrong":"2"}'];
  for (const said of bad) {
    assert.equal(readSheetCheck(said).kind, 'unreadable', said);
    const held = { talks: [], sheet: ['a line'], save: async () => {} };
    let asked = 0;
    await assert.rejects(sheetTalk(held, 's/1', 'f', { keep: (x) => x,
      ask: async () => ({ text: '{}' }), mend: async () => [],
      check: async () => { asked += 1; return { ...JSON.parse(said), said }; },
    }), undefined, said);
    assert.equal(held.talks.some((t) => t.state === 'confirmed'), false);
  }
});

test('the card reader: what was asked must be said', () => {
  const lines = ['Headline'];
  const logo = { differences: [] };
  const good = { lines, faults: [], logo,
    screens: [{ id: 'a', differences: [] }] };
  for (const bad of [{ lines, logo }, { ...good, faults: 'soft hand' },
    { ...good, faults: { a: 'x' } }, { ...good, error: 'x' },
    { ...good, faults: [true] }, { ...good, logo: undefined },
    { ...good, logo: { differences: 'redrawn' } },
    { ...good, screens: [] }, { ...good, screens: { id: 'a' } }]) {
    assert.equal(parseRead(JSON.stringify(bad), ['a']), null,
      JSON.stringify(bad));
  }
  assert.ok(parseRead(JSON.stringify({ ...good, notes: ['x'] }), ['a']));
});

test('the helper counts over runs and holds with no verdict', async () => {
  const { dir } = order();
  const run = () => askRead({ root: dir, order: 'J-1', matter: 'J-1/x',
    seat: 'creative-director', ask: async () => 'no',
    read: () => ({ kind: 'unreadable', why: 'nothing' }) });
  await assert.rejects(run, (e) => e.held.clock === true);
  assert.equal(rows(dir)[0].matter, 'J-1/x');
});
