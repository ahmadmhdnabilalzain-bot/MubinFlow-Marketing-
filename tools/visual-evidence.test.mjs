import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { readRefused } from './lib/refused.mjs';
import { loadAll, required, run, hashedPictures }
  from './check-visual-evidence.mjs';
import { checkVisual, matrixRows, requiredRefs }
  from './lib/visual-evidence.mjs';
import { ASPECTS, referenceProblems } from './lib/visual-aspects.mjs';
import { floorSites } from './lib/floor-sites.mjs';

const NOW = Date.parse('2026-12-17T20:00:00Z');
const ALL = () => true;
const has = (probs, needle) => assert.ok(
  probs.some((p) => p.includes(needle)), `${needle} in ${probs}`);
const aspect = () => ({ pictures: ['a.webp'], notes: ['one', 'two'] });
const page = (kind, url) => ({ label: kind, kind, url,
  pictures: ['a.webp'] });
const ref = () => ({
  id: 'x.test', category: 'brand', date: '2026-12-17',
  url: 'https://x.test', mapKinds: { case: 4, pricing: 1 },
  pages: [page('home', 'https://x.test'), page('case', 'https://x.test/c'),
    page('pricing', 'https://x.test/p')],
  aspects: Object.fromEntries(ASPECTS.map((n) => [n, aspect()])),
});
const mini = () => {
  const r = ref();
  r.aspects.motion.video = 'v.mp4';
  return r;
};
const probs = (r, ex = ALL) => referenceProblems('x.test', r, ex);

test('4nu a fully studied reference has no problems', () => {
  assert.deepEqual(probs(mini()), []);
});

test('4nu a missing aspect fails, for each of the fifteen', () => {
  assert.equal(ASPECTS.length, 15);
  for (const n of ASPECTS) {
    const r = mini();
    delete r.aspects[n];
    has(probs(r), `aspect ${n} is missing`);
  }
});

test('4nu an aspect is absent only with a reason', () => {
  const r = mini();
  r.aspects.arabic = { absent: 'no Arabic version on the site' };
  assert.deepEqual(probs(r), []);
  r.aspects.arabic = { absent: ' ' };
  has(probs(r), 'aspect arabic is absent with no reason');
});

test('4nu notes are two to four and pictures must exist', () => {
  const r = mini();
  r.aspects.icons.notes = ['one'];
  has(probs(r), 'aspect icons has 1 notes');
  r.aspects.icons.notes = ['1', '2', '3', '4', '5'];
  has(probs(r), 'aspect icons has 5 notes');
  r.aspects.icons = aspect();
  has(probs(r, () => false), 'picture a.webp is missing');
});

test('4nu motion needs a recording on disk', () => {
  const r = mini();
  delete r.aspects.motion.video;
  has(probs(r), 'aspect motion has no recording');
  r.aspects.motion.video = 'gone.mp4';
  has(probs(r, (p) => p !== 'gone.mp4'), 'no recording on disk');
});

test('4nv a page kind in the map must be captured or excused', () => {
  const r = mini();
  r.pages = r.pages.filter((p) => p.kind !== 'pricing');
  has(probs(r), 'page kind pricing is in the map but not captured');
  r.missingKinds = { pricing: 'the page needs a sign-in' };
  assert.deepEqual(probs(r), []);
});

test('4nv a reference without a home page fails unless excused', () => {
  const r = mini();
  r.pages = r.pages.filter((p) => p.kind !== 'home');
  has(probs(r), 'no home page and no reason');
});

test('4ns notSeen needs a reason; owner pictures are allowed', () => {
  const r = { category: 'brand', notSeen: { reason: ' ' } };
  has(probs(r), 'notSeen has no reason');
  r.notSeen = { reason: 'behind a bot check' };
  assert.deepEqual(probs(r), []);
  const o = mini();
  o.pages[0].pictures = [{ path: 'o.webp', source: 'owner' }];
  assert.deepEqual(probs(o), []);
});

test('4nu a reference in a wrong category fails', () => {
  const ev = { entries: [mini()] };
  has(checkVisual(ev, [{ id: 'x.test', category: 'seo' }],
    loadAll().matrices, NOW, ALL), 'category brand, need seo');
});

test('4ns a required reference without an entry fails', () => {
  const a = loadAll();
  const have = structuredClone(a);
  have.ev.entries = have.ev.entries.filter((e) => e.id !== 'feedbird');
  has(run(have, NOW), 'rival feedbird has no visual evidence');
});

test('4ns the real repository passes the visual evidence gate', () => {
  assert.deepEqual(run(loadAll(), NOW), []);
});

test('4nu every rival, floor site and named reference is required', () => {
  const a = loadAll();
  const ids = required(a).map((r) => r.id);
  assert.ok(ids.length >= 70, `${ids.length} references`);
  assert.equal(floorSites().length, 47);
  for (const s of floorSites()) assert.ok(ids.includes(s.id), s.id);
  assert.ok(ids.includes('horizonx'));
  const n = requiredRefs(a.rivals).filter((r) => r.category === 'social'
    && !r.siteOk);
  assert.equal(n.length, 14);
});

test('4hl a category account is seen through its own site', () => {
  const need = [{ id: '@x', category: 'social', siteOk: true }];
  const e = (o) => ({ ...mini(), id: '@x', ...o });
  const run1 = (o) => checkVisual({ entries: [e(o)] }, need,
    { brandM: { rows: [] }, socialM: { rows: [] }, seoM: { rows: [] } },
    NOW, ALL);
  assert.deepEqual(run1({ category: 'website', source: 'site' }), []);
  assert.deepEqual(run1({ category: 'social' }), []);
  has(run1({ category: 'website', source: 'floor' }), 'need social');
  has(run1({ category: 'brand', source: 'site' }), 'need social');
  const rival = [{ id: '@x', category: 'social' }];
  has(checkVisual({ entries: [e({ category: 'website', source: 'site' })] },
    rival, { brandM: { rows: [] }, socialM: { rows: [] },
      seoM: { rows: [] } }, NOW, ALL), 'need social');
});

const looks = (a, id = 'digital-card-page') => a.matrices.brandM.rows
  .find((r) => r.id === id);
const pass = () => structuredClone(loadAll());

test('4ns a looks row cannot be held without a side-by-side', () => {
  const a = pass();
  const r = looks(a);
  assert.equal(r.visual, true);
  delete r.gap;
  has(run(a, NOW), 'brand row digital-card-page: a looks row needs an '
    + 'existing side-by-side');
});

test('4ns a held looks row needs a picture that exists and a date', () => {
  const a = pass();
  const r = looks(a);
  delete r.gap;
  const pic = 'lab/w-visual-evidence/side-by-side-card.webp';
  r.visualEvidence = { picture: pic, leadReviewed: '2026-12-17' };
  const held = new Set([...hashedPictures(),
    ...readRefused().map((r) => r.path)]);
  const seen = (p) => p === pic || held.has(p) || fs.existsSync(p);
  assert.deepEqual(run(a, NOW, seen), []);
  has(run(a, NOW), 'side-by-side');
  r.visualEvidence.picture = 'lab/w-visual-evidence/card.webp';
  has(run(a, NOW, seen), 'side-by-side');
  r.visualEvidence = { picture: pic, leadReviewed: '' };
  has(run(a, NOW, seen), 'needs a leadReviewed date');
  r.visualEvidence.leadReviewed = '2027-01-01';
  has(run(a, NOW, seen), 'needs a leadReviewed date');
});

test('4ns a notSeen reference can never be scored as beaten', () => {
  const a = pass();
  const n = a.ev.entries.find((e) => e.notSeen).id;
  looks(a).beaten = [n];
  has(run(a, NOW), `beaten ${n} but not seen`);
  looks(a).beaten = ['nobody.example'];
  has(run(a, NOW), 'beaten nobody.example but not seen');
});

test('4ns a row about looks without the visual flag fails', () => {
  const a = pass();
  delete looks(a).visual;
  has(run(a, NOW), 'digital-card-page is about looks');
});

test('4ns the rows of all three matrices are checked', () => {
  const rows = matrixRows(loadAll().matrices);
  for (const f of ['brand', 'social', 'seo']) {
    assert.ok(rows.some((r) => r.file === f && r.row.visual), f);
  }
});
