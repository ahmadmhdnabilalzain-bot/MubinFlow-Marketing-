// LEDGER 4py: a read is made again once an amendment it has not seen
// is recorded, even after the council ran; not otherwise.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readExistsProblems } from './lib/make-rules.mjs';

const base = () => ({ businessRead: { file: 'docs/business-read.md' },
  records: [{ artifact: 'council-record' }],
  signed: ['client-brief'], amendments: [] });

test('a read the council ran on is kept without a new amendment', () => {
  assert.match(readExistsProblems(base())[0], /make-read-exists/);
});

test('an amendment the read has not seen lets it be made again', () => {
  const o = { ...base(), amendments: [{ said: 'the vision' }] };
  assert.deepEqual(readExistsProblems(o), []);
});

test('a read that has seen every amendment is kept', () => {
  const o = { ...base(), amendments: [{ said: 'v' }] };
  o.businessRead.amendmentsSeen = 1;
  assert.match(readExistsProblems(o)[0], /make-read-exists/);
});

import { sizeFaults } from './lib/ambition-gate.mjs';
import { carriedFaults } from './lib/read-carry.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

test('the owner\'s own "never as a small tool" is not a small frame', () => {
  const t = 'It must never read as a small-business tool.';
  assert.deepEqual(sizeFaults(t), []);
  assert.ok(sizeFaults('MubinFlow is a small-business tool.').length > 0);
  assert.ok(sizeFaults('The firm is as a small shop.').length > 0);
});

function orderWith(floor) {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'rc-')), 'i.json');
  fs.writeFileSync(f, JSON.stringify({ floor }));
  return { intake: { kind: 'chat', file: f } };
}

test('only what follows "Not known" is unknown (carried answers)', () => {
  const o = orderWith({ enquiries: { value:
    'Form requests go to the inbox; address set at build time.' },
  contact: { value: 'The team, through this order' } });
  const ok = [
    '4. Revenue: a contact request goes to the inbox. Not known: volume.',
    '- Not known: the inbox address for form requests. Set at build time.'];
  assert.deepEqual(carriedFaults(o, ok.join('\n')), []);
  assert.equal(carriedFaults(o, 'Contact: Not known').length, 1);
  assert.equal(carriedFaults(o, 'Not known: who handles enquiries').length,
    1);
});

test('a label or another thing\'s go-live is not an answered field', () => {
  const o = orderWith({ enquiries: { value: 'Form requests go to the inbox' },
    launch: { value: 'No fixed date; after the client approves' } });
  const t = ['5. Leaders: Not known: no rival scan has been done.',
    '8. Open: Not known: the Marketing app go-live date (ask the owner).',
    '- Not known: the launch date.'];
  assert.equal(carriedFaults(o, t.join('\n')).length, 1);
});

import { briefAmended, existsProblems, filedVersion } from
  './lib/make-rules.mjs';

test('a signed brief older than an amendment is made again (4py)', () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'bf-')), 'b.json');
  fs.writeFileSync(f, JSON.stringify({ envelope: { date: '2026-12-18',
    version: 4 } }));
  const o = { signed: ['client-brief'], records: [{ artifact:
    'client-brief', files: [f] }], amendments: [{ date: '2026-12-20' }] };
  assert.equal(briefAmended(o), true);
  assert.deepEqual(existsProblems(o, 'client-brief'), []);
  // the new version starts after the signed one, so it is really made
  assert.equal(filedVersion(o, 'client-brief'), 4);
  const same = { ...o, amendments: [{ date: '2026-12-18' }] };
  assert.match(existsProblems(same, 'client-brief')[0], /make-exists/);
  assert.equal(filedVersion(same, 'client-brief'), 1);
});
