// LEDGER 4oa: the HorizonX catalogue holds. Every URL in the site map
// snapshot has a row; every row is held by a file of ours that exists
// or is a named gap with a unit; every capture is held by hash.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { check, exploreSplit, flat, PARTS, rowProblems, shotsList, sitemapUrls }
  from './lib/horizonx-catalogue.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const DIR = path.join(ROOT, 'org', 'horizonx-catalogue');
const json = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
const map = json('sitemap.json');
const parts = {};
for (const p of PARTS) {
  if (fs.existsSync(path.join(DIR, `${p}.json`))) parts[p] = json(`${p}.json`);
}
const lists = Object.fromEntries(PARTS.map((p) => [p, shotsList(ROOT, p)]));
const pending = map.pending || [];

test('the catalogue holds: every URL, every row, every capture', () => {
  const bad = check({ root: ROOT, map, parts, pending, lists });
  assert.deepEqual(bad.slice(0, 20), [], `${bad.length} problems`);
});

test('the snapshot counts match its lines', () => {
  const urls = sitemapUrls(map);
  assert.equal(urls.length, map.total);
  assert.equal(new Set(urls).size, urls.length);
  const s = exploreSplit(urls);
  assert.equal(s.a.length + s.b.length, map.counts.explore);
});

// Each rule must fail when broken: plant the fault on a copy of one row.
const good = () => structuredClone(parts.c.find((r) => r.ours && r.gap
  && r.family === 'tool-editor'));
const probs = (r) => rowProblems(ROOT, 'c', r, lists);

test('a row with neither ours nor gap fails', () => {
  const r = good(); delete r.ours; delete r.gap;
  assert.match(probs(r).join('\n'), /neither ours nor gap/);
});

test('a gap without a unit fails', () => {
  const r = good(); delete r.ours; r.gap.unit = '';
  assert.match(probs(r).join('\n'), /gap needs reason and unit/);
});

test('a held file that does not exist fails', () => {
  const r = good(); r.ours = ['packages/nope/none.ts'];
  assert.match(probs(r).join('\n'), /no file packages\/nope/);
});

test('a row for a family outside the list fails', () => {
  const r = good(); r.family = 'banana';
  assert.match(probs(r).join('\n'), /family banana/);
});

test('a capture missing from the hash list fails', () => {
  const r = good(); r.capture = { desktop: 'lab/w-hx-c/shots/x.webp' };
  assert.match(probs(r).join('\n'), /not in shots.sha256/);
});

test('a capture with neither pictures nor a reason fails', () => {
  const r = good(); r.capture = { notSeen: { reason: ' ' } };
  assert.match(probs(r).join('\n'), /notSeen without a reason/);
});

test('a claim without quoted words fails', () => {
  const r = parts.c.find((x) => x.family === 'claim');
  const c = structuredClone(r); c.quote = '';
  assert.match(probs(c).join('\n'), /claim without quoted words/);
});

test('a URL in the site map with no row fails', () => {
  const m = structuredClone(map);
  m.families.cursors = ['/cursors-that-have-no-row'];
  const bad = check({ root: ROOT, map: m, parts, pending, lists });
  assert.ok(bad.some((b) => b.includes('cursors-that-have-no-row')));
});

const stub = (url) => ({ url, family: 'other', ours: ['tools/web.mjs'],
  capture: { notSeen: { reason: 'stand-in row for this test' } } });

test('an explore URL with no row fails once its parts are merged', () => {
  const s = exploreSplit(sitemapUrls(map));
  const live = { ...parts, a: s.a.map(stub), b: s.b.map(stub) };
  assert.deepEqual(check({ root: ROOT, map, parts: live, pending: [],
    lists }), []);
  const lost = s.b[3];
  live.b = live.b.filter((r) => flat(r.url) !== lost);
  const bad = check({ root: ROOT, map, parts: live, pending: [], lists });
  assert.deepEqual(bad, [`no row for ${lost}`]);
});

test('a merged part still marked pending fails', () => {
  const live = { ...parts, a: [] };
  const bad = check({ root: ROOT, map, parts: live, pending: ['a'],
    lists });
  assert.ok(bad.some((b) => b.includes('part a is merged')));
});

test('a missing part that is not pending fails', () => {
  const bad = check({ root: ROOT, map, parts: { c: parts.c }, pending: [],
    lists });
  assert.ok(bad.some((b) => b.includes('part a file missing')));
});
