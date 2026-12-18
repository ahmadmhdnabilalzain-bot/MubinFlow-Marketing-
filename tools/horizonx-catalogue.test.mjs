// LEDGER 4oa: the HorizonX catalogue holds. Every catalogue URL has a row
// in exactly one part (a, b, c, or d with d2 and d3 as one), or is on
// the shrinking list of unassigned URLs; every row is held by a file of
// ours that exists or is a named gap with a unit; part c's captures are
// held by hash.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { check, debtUrls, groupOf, PART_FILES, rowProblems, shotsList,
  sitemapUrls, urlOf } from './lib/horizonx-catalogue.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const DIR = path.join(ROOT, 'org', 'horizonx-catalogue');
const json = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
const map = json('sitemap.json');
const unassigned = debtUrls(json('unassigned.json'));
const parts = {};
for (const p of PART_FILES) {
  if (fs.existsSync(path.join(DIR, `${p}.json`))) parts[p] = json(`${p}.json`);
}
const lists = { c: shotsList(ROOT, 'c') };

test('the catalogue holds: every URL, every row, every capture', () => {
  const bad = check({ root: ROOT, map, parts, unassigned, lists });
  assert.deepEqual(bad.slice(0, 20), [], `${bad.length} problems`);
});

test('the snapshot counts match its lines', () => {
  const urls = sitemapUrls(map);
  assert.equal(urls.length, map.total);
  assert.equal(new Set(urls).size, urls.length);
  assert.equal(unassigned.length, json('unassigned.json').count);
});

const good = () => structuredClone(parts.c.find((r) => r.ours && r.gap
  && r.capture?.desktop));
const probs = (r) => rowProblems(ROOT, 'c', r, lists);
const run = (over) => check({ root: ROOT, map, unassigned, lists,
  parts: { ...parts, ...over } });
const one = (p, f) => parts[p].find(f);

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
  const c = structuredClone(one('c', (x) => x.family === 'claim'));
  c.quote = '';
  assert.match(probs(c).join('\n'), /claim without quoted words/);
});

test('a URL with no row fails', () => {
  const lost = urlOf(parts.a[3]);
  const bad = run({ a: parts.a.filter((r) => urlOf(r) !== lost) });
  assert.deepEqual(bad, [`no row for ${lost}`]);
});

test('a URL in two parts fails', () => {
  const dup = structuredClone(parts.a[3]);
  const bad = run({ b: [...parts.b, dup] });
  assert.deepEqual(bad, [`${urlOf(dup)} is in parts a and b`]);
});

test('d, d2 and d3 count as one part', () => {
  const dup = structuredClone(parts.d[0]);
  assert.equal(groupOf('d2'), 'd');
  assert.deepEqual(run({ d2: [...parts.d2, dup] }), []);
});

test('a listed URL that gained a row fails', () => {
  const row = structuredClone(parts.a[3]);
  row.url = unassigned[0];
  const bad = run({ b: [...parts.b, row] });
  assert.deepEqual(bad, [`${unassigned[0]} has a row: drop it from `
    + 'unassigned']);
});

test('a part file that is missing fails', () => {
  const { b, ...rest } = parts;
  const bad = check({ root: ROOT, map, parts: rest, unassigned, lists });
  assert.ok(bad.includes('part b file missing'));
});
