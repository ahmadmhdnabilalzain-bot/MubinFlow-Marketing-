// LEDGER 4yg: the concept sheet is one page built by code. It is under
// 8 KB, carries every item of the brief once (as a slot), carries the
// sector patterns and the kept colours once, names no ban and no
// roadmap, prints at most ten limits from the gate list, and is built
// the same way for any order.
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { briefItemsOf } from './lib/brief-coverage.mjs';
import {
  conceptSheet, limitLines, SHEET_GATES, SHEET_MAX_BYTES,
} from './lib/concept-sheet.mjs';
import { slotTable } from './lib/concept-slots.mjs';
import { stockOf } from './lib/card-effects.mjs';
import { otherOrder, ownOrder } from './lib/cards-test-kit.mjs';
import { amendedWords, briefWords } from './lib/concept-sheet.mjs';
import { rivalsOf } from './lib/concept-rivals.mjs';
import { suiteRecordOf } from './lib/visual-flow-council.mjs';
import { warnOver } from './lib/size-warn.mjs';
import { filedAfresh } from './lib/refiled-testkit.mjs';

const count = (text, needle) => text.split(needle).length - 1;

test('the own-site sheet is under 8 KB', () => {
  const s = conceptSheet(ownOrder());
  warnOver('a test sheet', s.bytes, SHEET_MAX_BYTES);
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
  async () => {
    const o = { ...await filedAfresh(ownOrder()), screenAssets: [{ id: 'm',
      product: 'MubinFlow - Marketing', file: 'x/marketing-home.png' }] };
    const s = conceptSheet(o).text;
    for (const n of o.sectorPatterns.names) {
      assert.equal(count(s, `- ${n}:`), 1, n);
    }
    for (const c of o.brand.colours) {
      assert.equal(count(s, `#${c.hex}`), 1, c.hex);
    }
    assert.match(s, /Real product screens on file \(9\).*marketing home/);
    assert.match(s, /Brand marks on file: 5/);
    assert.match(s, /calm modern motion/);
  });

test('no roadmap, no ban named, no amendment note, no web address', () => {
  const s = conceptSheet(ownOrder()).text;
  assert.doesNotMatch(s, /coming soon|roadmap|\+\s*\d+\s+more/i);
  assert.deepEqual(stockOf(s), []);
  assert.doesNotMatch(s, /Amendment/);
  assert.doesNotMatch(s, /lusion|obys|\.ae\b/i);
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
  warnOver('a test sheet', s.bytes, SHEET_MAX_BYTES);
  for (const [i, n] of ['Acme - Dental', 'Acme - Optics',
    'Acme - Physio'].entries()) {
    assert.equal(count(s.text, n), 1, n);
    assert.match(s.text, new RegExp(`\\{product:${i + 1}\\}`));
  }
  assert.match(s.text, /Colours: #0B2B26, #F2EFE6, #C9B27C/);
  assert.match(s.text, /No product screens on file/);
  assert.doesNotMatch(s.text, /MubinFlow/);
});

test('Amendment 12 sets the business line; the v8 agency line is gone',
  () => {
    const s = conceptSheet(ownOrder()).text;
    assert.match(s, /all-in-one business solution, built sector by sector/);
    assert.match(s, /complete system for one sector/);
    assert.match(s, /\{product:2\} covers everything a company's marketing/);
    assert.doesNotMatch(s, /approves every piece of work/);
    assert.doesNotMatch(s, /what was done and its cost/);
    assert.match(s, /goes to a contact form/);
    assert.match(s, /every company size/);
  });

test('the sheet carries the kept rivals, read and dated, and the craft '
  + 'benchmark under taste, none of them as a rival', () => {
  const o = ownOrder();
  const s = conceptSheet(o).text;
  const r = rivalsOf(o);
  assert.ok(r.rivals.length >= 1);
  assert.ok(s.includes('## Rivals the buyer also sees (read on their '
    + 'home pages, 2026-12-21)'));
  for (const x of r.rivals) assert.equal(count(s, `- ${x.name}:`), 1, x.name);
  for (const out of ['Odoo', 'Zoho', 'Oracle', 'Applied Systems']) {
    assert.doesNotMatch(s, new RegExp(out), `${out} is out`);
  }
  assert.match(s, /never name them on the page/);
  assert.match(s, /Craft benchmark: horizonx\.so/);
  assert.ok(s.indexOf('Craft benchmark') > s.indexOf("client's taste"));
  warnOver('a test sheet', Buffer.byteLength(s), SHEET_MAX_BYTES);
});

test('the rivals are the order\'s data: none recorded, no section; '
  + 'seven recorded, seven kept', () => {
  const o = otherOrder();
  assert.deepEqual(rivalsOf(o).rivals, []);
  assert.doesNotMatch(conceptSheet(o).text, /Rivals the buyer/);
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'rv-')),
    'r.json');
  fs.writeFileSync(f, JSON.stringify({ readOn: '2027-01-02', rivals:
    Array.from({ length: 7 }, (_, i) => ({ name: `Rival${i}`,
      line: `line ${i}` })) }));
  const s = conceptSheet({ ...o, rivals: { file: f } }).text;
  assert.match(s, /read on their home pages, 2027-01-02/);
  assert.equal(count(s, '- Rival'), 7);
});

test('an amendment overrides the brief body, field by field, the later '
  + 'one winning', () => {
  const base = { business: 'old', audience: 'old aud', why: 'old why' };
  const am = (name, to) => ({ changes: [{ kind: 'service', action:
    'change', name, to }] });
  const a = amendedWords({ amendments: [
    am('X brand definition', 'first'), am('Customers: big firms; x'),
    am('Actions: go here'), am('Y brand definition', 'second')] }, base);
  assert.equal(a.business, 'second');
  assert.equal(a.audience, 'big firms');
  assert.equal(a.actions, 'go here');
  assert.equal(a.defined, true);
  assert.equal(amendedWords({}, base).business, 'old');
  assert.equal(briefWords(otherOrder()).business.slice(0, 11), 'Acme runs c');
});

test('5bk, 5bi: our own sheet offers no status and tells every product',
  () => {
    const { text } = conceptSheet(ownOrder());
    assert.doesNotMatch(text, /\{status:\d\} =|= Live/);
    const about = text.split('## The offer')[0];
    for (const n of [1, 2, 3]) assert.ok(about.includes(`{product:${n}}`), n);
  });
