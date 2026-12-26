// A pass is said, never assumed: the strict reading, and the three judges
// that passed an answer judging nothing.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { directorReview } from './lib/app-look/review.mjs';
import { contextOf } from './lib/app-look/seat.mjs';
import { parseRead } from './lib/card-preview-read.mjs';
import { sheetOf } from './lib/document-sheet.mjs';
import { byId, list, readStrict, row, str, Unreadable }
  from './lib/strict-answer.mjs';

const shape = row({ faults: byId(['a', 'b'], list(str)) });
const good = { faults: { a: [], b: ['the handle is bent'] } };

test('only the whole answer asked is read', () => {
  assert.deepEqual(readStrict(shape, `ok ${JSON.stringify(good)}`), good);
  for (const bad of ['', '[]', '{}', { error: 'x' }, [], { faults: [] },
    { faults: { a: [] } }, { faults: { ...good.faults, c: [] } },
    { faults: { a: [], b: 'bent' } }, { faults: { a: [], b: {} } },
    { faults: { a: [], b: [''] } }, { ...good, note: 'x' },
    { ...good, error: null }]) {
    assert.throws(() => readStrict(shape, bad), Unreadable,
      JSON.stringify(bad));
  }
});

const NOTHING = ['{}', '{"error":"cannot see the pictures"}',
  '{"faults":"the button is cut"}', '{"faults":{"x":["cut"]}}',
  '{"faults":{"one":"the button is cut"}}', '{"faults":[]}', ''];

/** One review of the part `one`, the director answering `text`. */
function reviewed(text) {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'look-')),
    'order.json');
  fs.writeFileSync(file, '{"job":"APP-1"}');
  const ctx = contextOf(file, { job: 'APP-1' },
    { ask: async () => ({ text, costUsd: 0 }) });
  return directorReview(ctx, { step: 'look', what: 'w', ids: ['one'],
    files: [], ask: 'look' });
}

test('app look: an answer that judges nothing passes no part', async () => {
  assert.deepEqual(await reviewed('{"faults":{"one":[]}}'), { one: [] });
  for (const text of NOTHING) {
    await assert.rejects(reviewed(text), /unreadable|held|words/i, text);
  }
});

test('card preview: an answer that judges nothing is not read', () => {
  const ok = { lines: ['A'], faults: [], logo: { differences: [] },
    screens: [] };
  assert.ok(parseRead(JSON.stringify(ok)));
  for (const over of [{ faults: 'the logo is redrawn' },
    { faults: { a: 1 } }, { faults: undefined }, { error: 'no picture' },
    { lines: 'A' }]) {
    assert.equal(parseRead(JSON.stringify({ ...ok, ...over })), null,
      JSON.stringify(over));
  }
});

const FACTS = '{"facts":[{"area":"business","say":"They bake bread.",'
  + '"page":"1"}],"leftOut":[]}';

test('document sheet: a checker that judges nothing confirms nothing',
  async () => {
    for (const said of ['{}', '{"error":"I could not read the document"}',
      '{"lost":"the hours","wrong":[],"leftOut":[]}',
      '{"lost":[],"wrong":["2"],"leftOut":[]}', '']) {
      const state = {};
      const ask = async (q) => ({ text: q.role === 'account-manager'
        ? said : FACTS });
      await assert.rejects(sheetOf({ ask, name: 'n', text: 'bread',
        doc: 'd', kind: 'file', keep: { state } }), /not confirmed/, said);
      assert.equal(state.talks[0].state === 'confirmed', false);
      assert.ok(state.talks[0].turns.some((x) => x.silent), said);
    }
  });
