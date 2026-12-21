// LEDGER 4yg: the concept sheet is one page built by code. It is under
// 8 KB, carries every item of the brief once (as a slot), carries the
// sector patterns and the kept colours once, names no ban and no
// roadmap, prints at most ten limits from the gate list, and is built
// the same way for any order.
import test from 'node:test';
import assert from 'node:assert/strict';
import { briefItemsOf } from './lib/brief-coverage.mjs';
import {
  conceptSheet, limitLines, SHEET_GATES, SHEET_MAX_BYTES,
} from './lib/concept-sheet.mjs';
import { slotTable } from './lib/concept-slots.mjs';
import { stockOf } from './lib/card-effects.mjs';
import { otherOrder, ownOrder } from './lib/cards-test-kit.mjs';
import { suiteRecordOf } from './lib/visual-flow-council.mjs';

const count = (text, needle) => text.split(needle).length - 1;

test('the own-site sheet is under 8 KB', () => {
  const s = conceptSheet(ownOrder());
  assert.ok(s.bytes < SHEET_MAX_BYTES, `${s.bytes} bytes`);
  assert.equal(s.bytes, Buffer.byteLength(s.text));
});

test('it carries every item of the brief exactly once', () => {
  const o = ownOrder();
  const s = conceptSheet(o).text;
  const items = briefItemsOf(o, suiteRecordOf(o));
  assert.ok(items.length >= 2);
  items.forEach((name, i) => {
    assert.equal(count(s, name), 1, `${name} appears once`);
    assert.equal(count(s, `{product:${i + 1}} = ${name}`), 1);
  });
});

test('every sector pattern and kept colour once, taste and assets in',
  () => {
    const o = ownOrder();
    const s = conceptSheet(o).text;
    for (const n of o.sectorPatterns.names) {
      assert.equal(count(s, `- ${n}:`), 1, n);
    }
    for (const c of o.brand.colours) {
      assert.equal(count(s, `#${c.hex}`), 1, c.hex);
    }
    assert.match(s, /Real product screens on file \(8\)/);
    assert.match(s, /Brand marks on file: 5/);
    assert.match(s, /calm modern motion/);
  });

test('no roadmap, no ban named, no amendment note, no web address', () => {
  const s = conceptSheet(ownOrder()).text;
  assert.doesNotMatch(s, /coming soon|roadmap|\+\s*\d+\s+more/i);
  assert.deepEqual(stockOf(s), []);
  assert.doesNotMatch(s, /Amendment/);
  assert.doesNotMatch(s, /lusion|obys|horizonx|\.ae\b/i);
});

test('the limits are printed from the gate list: ten at most', () => {
  const o = ownOrder();
  const lines = limitLines(o, slotTable(o));
  assert.ok(lines.length > 0 && lines.length <= 10);
  assert.equal(lines.length, SHEET_GATES.length);
  assert.ok(lines.every((l) => /^- \[card-/.test(l)));
  assert.ok(lines.every((l) => !/card-stock|card-distinct/.test(l)));
});

test('another order gets its own sheet, with its three products', () => {
  const o = otherOrder();
  const s = conceptSheet(o);
  assert.ok(s.bytes < SHEET_MAX_BYTES);
  for (const [i, n] of ['Acme - Dental', 'Acme - Optics',
    'Acme - Physio'].entries()) {
    assert.equal(count(s.text, n), 1, n);
    assert.match(s.text, new RegExp(`\\{product:${i + 1}\\}`));
  }
  assert.match(s.text, /Colours: #0B2B26, #F2EFE6, #C9B27C/);
  assert.match(s.text, /No product screens on file/);
  assert.doesNotMatch(s.text, /MubinFlow/);
});
