import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadAll, run, hashedPictures } from './check-visual-evidence.mjs';
import { rivalIds, matrixRows } from './lib/visual-evidence.mjs';

const NOW = Date.parse('2026-12-17T20:00:00Z');
const fresh = () => structuredClone(loadAll());
const has = (probs, needle) => assert.ok(
  probs.some((p) => p.includes(needle)), `${needle} in ${probs}`);
const looks = (a, file = 'brandM', id = 'digital-card-page') =>
  a.matrices[file].rows.find((r) => r.id === id);

test('4ns the real repository passes the visual evidence gate', () => {
  assert.deepEqual(run(fresh(), NOW), []);
});

test('4ns every rival of the four files has an entry', () => {
  const a = fresh();
  const ids = rivalIds(a.rivals);
  assert.ok(ids.length >= 28, `${ids.length} rivals`);
  const have = new Set(a.ev.entries.map((e) => e.id));
  for (const id of ids) assert.ok(have.has(id), id);
});

test('4ns a rival without an entry fails', () => {
  const a = fresh();
  a.ev.entries = a.ev.entries.filter((e) => e.id !== 'feedbird');
  has(run(a, NOW), 'rival feedbird has no visual evidence');
});

test('4ns a named reference without an entry fails', () => {
  const a = fresh();
  assert.deepEqual(a.refs, ['horizonx']);
  a.ev.entries = a.ev.entries.filter((e) => e.id !== 'horizonx');
  has(run(a, NOW), 'rival horizonx has no visual evidence');
});

test('4ns a picture that is not on disk fails', () => {
  const a = fresh();
  const e = a.ev.entries.find((x) => !x.notSeen);
  e.pages[0].pictures[0] = 'lab/w-visual-evidence/shots/none.webp';
  has(run(a, NOW), 'none.webp is missing');
});

test('4ns an entry with no pictures and no notSeen fails', () => {
  const a = fresh();
  const e = a.ev.entries.find((x) => !x.notSeen);
  e.pages = [];
  has(run(a, NOW), 'no pictures and not notSeen');
});

test('4ns notSeen needs a reason and lists no pictures', () => {
  const a = fresh();
  const e = a.ev.entries.find((x) => x.notSeen);
  e.notSeen.reason = ' ';
  has(run(a, NOW), 'notSeen needs a reason');
  e.notSeen.reason = 'bot check';
  e.pages = [{ label: 'home', pictures: ['x.webp'] }];
  has(run(a, NOW), 'notSeen but pictures are listed');
});

test('4ns three to six notes are required', () => {
  const a = fresh();
  const e = a.ev.entries.find((x) => !x.notSeen);
  e.notes = e.notes.slice(0, 2);
  has(run(a, NOW), 'need 3 to 6');
});

test('4ns a looks row cannot be held without a side-by-side', () => {
  const a = fresh();
  const r = looks(a);
  assert.equal(r.visual, true);
  delete r.gap;
  has(run(a, NOW), 'brand row digital-card-page: a looks row needs an '
    + 'existing side-by-side');
});

test('4ns a held looks row needs a picture that exists and a date', () => {
  const a = fresh();
  const r = looks(a);
  delete r.gap;
  r.visualEvidence = {
    picture: 'lab/w-visual-evidence/side-by-side-none.webp',
    leadReviewed: '2026-12-17',
  };
  has(run(a, NOW), 'side-by-side');
  r.visualEvidence.picture = 'lab/w-visual-evidence/shots/blinq.me/'
    + 'home-desktop-first.webp';
  has(run(a, NOW), 'side-by-side');
});

test('4ns a held looks row passes with picture and review date', () => {
  const a = fresh();
  const r = looks(a);
  delete r.gap;
  const pic = 'lab/w-visual-evidence/side-by-side-card.webp';
  r.visualEvidence = { picture: pic, leadReviewed: '2026-12-17' };
  const listed = hashedPictures();
  const seen = (p) => p === pic || fs.existsSync(p)
    || listed.has(p);
  assert.deepEqual(run(a, NOW, seen), []);
  r.visualEvidence.leadReviewed = '';
  has(run(a, NOW, seen), 'needs a leadReviewed date');
  r.visualEvidence.leadReviewed = '2027-01-01';
  has(run(a, NOW, seen), 'needs a leadReviewed date');
});

test('4ns a notSeen rival can never be scored as beaten', () => {
  const a = fresh();
  const n = a.ev.entries.find((e) => e.notSeen);
  looks(a).beaten = [n.id];
  has(run(a, NOW), `beaten ${n.id} but not seen`);
});

test('4ns a rival with no entry can never be scored as beaten', () => {
  const a = fresh();
  looks(a).beaten = ['nobody.example'];
  has(run(a, NOW), 'beaten nobody.example but not seen');
});

test('4ns a row about looks without the visual flag fails', () => {
  const a = fresh();
  const r = looks(a);
  delete r.visual;
  has(run(a, NOW), 'digital-card-page is about looks');
});

test('4ns the rows of all three matrices are checked', () => {
  const rows = matrixRows(fresh().matrices);
  for (const f of ['brand', 'social', 'seo']) {
    assert.ok(rows.some((r) => r.file === f && r.row.visual), f);
  }
});
