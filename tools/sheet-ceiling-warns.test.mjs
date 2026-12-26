// LEDGER 4yi: an internal size ceiling warns and logs; it never stops.
// A concept sheet over its ceiling is still drafted (stand-in writers).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { draftCards } from './lib/concept-cards.mjs';
import { conceptSheet, SHEET_MAX_BYTES } from './lib/concept-sheet.mjs';
import { standInAsk } from './lib/cards-standin.mjs';
import { MODELS } from './lib/cards-test-kit.mjs';
import { madeOwnSite } from './lib/made-order.mjs';

function bigOrder() {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-')),
    'rivals.json');
  fs.writeFileSync(file, JSON.stringify({ readOn: '2026-12-22',
    rivals: [{ name: 'longreader', line: 'word '.repeat(2000) }] }));
  return { ...madeOwnSite(), rivals: { file } };
}

test('4yi: a sheet over 8 KB is warned about and still drafted',
  async (t) => {
    const order = bigOrder();
    assert.ok(conceptSheet(order).bytes > SHEET_MAX_BYTES);
    const warned = t.mock.method(console, 'warn', () => {});
    const r = await draftCards(order, { ask: standInAsk(order),
      models: MODELS, job: 'J1', jobsRoot: 'jobs' });
    assert.equal(r.cards.length, 12);
    assert.match(String(warned.mock.calls[0].arguments[0]),
      /concept sheet is \d+ bytes/);
  });
