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
import { otherOrder } from './lib/cards-test-kit.mjs';
import { madeOwnSite } from './lib/made-order.mjs';
import { amendedWords, briefWords } from './lib/concept-sheet.mjs';
import { rivalsOf } from './lib/concept-rivals.mjs';
import { suiteRecordOf } from './lib/visual-flow-council.mjs';
import { warnOver } from './lib/size-warn.mjs';

const count = (text, needle) => text.split(needle).length - 1;

test('the own-site sheet is under 8 KB', () => {
  const s = conceptSheet(madeOwnSite());
  warnOver('a test sheet', s.bytes, SHEET_MAX_BYTES);
  assert.equal(s.bytes, Buffer.byteLength(s.text));
});

test('it carries every item of the brief exactly once', () => {
  const o = madeOwnSite();
  const s = conceptSheet(o).text;
  const items = briefItemsOf(o, suiteRecordOf(o));
  assert.ok(items.length >= 2);
  items.forEach((name, i) => {
    assert.equal(count(s, name), 1, `${name} appears once`);
    assert.equal(count(s, `{product:${i + 1}} = ${name}`), 1);
  });
});

/** The made order whose intake also holds these uploads, by name. */
const withUploads = (names) => {
  const o = madeOwnSite();
  const intake = JSON.parse(fs.readFileSync(o.intake.file, 'utf8'));
  fs.writeFileSync(o.intake.file, JSON.stringify({ ...intake,
    uploads: names.map((name) => ({ name, ref: name })) }));
  return o;
};

test('every sector pattern and kept colour once, taste and assets in',
  () => {
    const o = { ...withUploads(['logo-ink.svg', 'logo-paper.svg',
      'shop-front.jpg']), screenAssets: [{ id: 'm',
      product: 'Nakhla - Stock', file: 'x/stock-home.png' }] };
    const s = conceptSheet(o).text;
    for (const n of o.sectorPatterns.names) {
      assert.equal(count(s, `- ${n}:`), 1, n);
    }
    for (const c of o.brand.colours) {
      assert.equal(count(s, `#${c.hex}`), 1, c.hex);
    }
    assert.match(s, /Real product screens on file \(2\).*stock home/);
    assert.match(s, /Brand marks on file: 2/);
    assert.match(s, /Plain and warm, never loud/);
  });

test('no roadmap, no ban named, no amendment note, no web address', () => {
  const s = conceptSheet(madeOwnSite()).text;
  assert.doesNotMatch(s, /coming soon|roadmap|\+\s*\d+\s+more/i);
  assert.deepEqual(stockOf(s), []);
  assert.doesNotMatch(s, /Amendment/);
  assert.doesNotMatch(s, /sandline\.so\/|\.ae\b|\.example\b/i);
});

test('the limits are printed from the gate list: ten at most', () => {
  const o = madeOwnSite();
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
  assert.doesNotMatch(s.text, /Nakhla/);
});

const change = (name, to) => ({ changes: [{ kind: 'service',
  action: 'change', name, ...(to ? { to } : {}) }] });
const DEFINED = 'Nakhla is an all-in-one business solution, built sector '
  + 'by sector. Nakhla - Stock is a complete system for one sector. '
  + 'Nakhla - Bookings covers everything a company\'s front desk does.';

test('a later brand definition sets the business line; the brief\'s own '
  + 'line is gone', () => {
  const s = conceptSheet({ ...madeOwnSite(), amendments: [
    change('Nakhla brand definition', DEFINED),
    change('Actions: every button goes to a contact form'),
    change('Customers: shops of every company size; x')] }).text;
  assert.match(s, /all-in-one business solution, built sector by sector/);
  assert.match(s, /complete system for one sector/);
  assert.match(s, /\{product:2\} covers everything a company's front desk/);
  assert.doesNotMatch(s, /sells two systems/);
  assert.match(s, /goes to a contact form/);
  assert.match(s, /every company size/);
});

test('the sheet carries the kept rivals, read and dated, and the craft '
  + 'benchmark under taste, none of them as a rival', () => {
  const o = madeOwnSite();
  const s = conceptSheet(o).text;
  const r = rivalsOf(o);
  assert.equal(r.rivals.length, 2);
  assert.ok(s.includes('## Rivals the buyer also sees (read on their '
    + 'home pages, 2026-12-01)'));
  for (const x of r.rivals) assert.equal(count(s, `- ${x.name}:`), 1, x.name);
  assert.equal(count(s, '- sandline.so:'), 0, 'a craft mark is no rival');
  assert.match(s, /never name them on the page/);
  assert.match(s, /Craft benchmark: sandline\.so/);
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
    const { text } = conceptSheet({ ...madeOwnSite(), amendments: [
      change('Nakhla brand definition', DEFINED)] });
    assert.doesNotMatch(text, /\{status:\d\} =|= Live/);
    const about = text.split('## The offer')[0];
    for (const n of [1, 2]) assert.ok(about.includes(`{product:${n}}`), n);
  });
