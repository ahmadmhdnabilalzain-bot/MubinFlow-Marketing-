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
import { convertPart } from './lib/horizonx-convert.mjs';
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
const raw = { a: parts.a, b: parts.b };
// Parts a and b keep their own row shapes; the test reads them through
// the converter, which keeps every measured field.
for (const p of ['a', 'b']) parts[p] = convertPart(ROOT, p, raw[p]);
const lists = Object.fromEntries(['a', 'b', 'c']
  .map((p) => [p, shotsList(ROOT, p)]));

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
  assert.ok(bad.includes(`${urlOf(dup)} is in parts a and b`));
});

test('d, d2 and d3 count as one part', () => {
  const dup = structuredClone(parts.d[0]);
  assert.equal(groupOf('d2'), 'd');
  assert.deepEqual(run({ d2: [...parts.d2, dup] }), []);
});

test('a listed URL that has a row fails', () => {
  const u = urlOf(parts.a[3]);
  const bad = check({ root: ROOT, map, parts, lists,
    unassigned: [...unassigned, u] });
  assert.deepEqual(bad, [`${u} has a row: drop it from unassigned`]);
});

test('a part file that is missing fails', () => {
  const { b, ...rest } = parts;
  const bad = check({ root: ROOT, map, parts: rest, unassigned, lists });
  assert.ok(bad.includes('part b file missing'));
});

test('a planted fault in a converted a row fails', () => {
  const rows = structuredClone(raw.a);
  const i = rows.findIndex((r) => r.family === 'sound');
  delete rows[i].ours; delete rows[i].lacks;
  const bad = run({ a: convertPart(ROOT, 'a', rows) });
  assert.match(bad.join('\n'), /neither ours nor gap/);
});

test('a planted fault in a converted b row fails', () => {
  const rows = structuredClone(raw.b);
  rows[2].gap.unit = '';
  const bad = run({ b: convertPart(ROOT, 'b', rows) });
  assert.match(bad.join('\n'), /gap needs reason and unit/);
});

test('a converted row whose capture is not held fails', () => {
  const rows = structuredClone(parts.b);
  rows[2].capture = { files: ['lab/w-hx-b/shots/not-held/x.png'] };
  assert.match(run({ b: rows }).join('\n'), /not in shots.sha256/);
});

test('conversion keeps every measured field', () => {
  for (const p of ['a', 'b']) {
    parts[p].forEach((row, i) => {
      for (const k of Object.keys(raw[p][i])) {
        const kept = k in row || k in row.measured
          || ['onLoad', 'onScroll', 'onHover', 'onClick', 'onDrag',
            'lacks', 'whatItIs', 'subtype'].includes(k);
        assert.ok(kept, `${p}:${row.slug} lost ${k}`);
      }
    });
  }
});

test('4op: a row that is ours on a verdict before the cut fails', () => {
  const row = { family: 'shader', url: 'https://horizonx.so/shaders/x',
    capture: { notSeen: { reason: 'r' } },
    ours: ['packages/shader-library/src/looks/looks.json'],
    verdict: 'lab/w-gap-shaders/verdicts/cobalt-abyss-016-r2.json' };
  const out = rowProblems(ROOT, 'd', row, lists).join('\n');
  assert.match(out, /ours on a verdict made before the cut/);
  assert.match(out, /verdict key names a void verdict/);
  const bare = { ...row };
  delete bare.verdict;
  assert.match(rowProblems(ROOT, 'd', bare, lists).join('\n'),
    /ours with no verdict that counts/);
  const gap = { reason: ['judged lose: ours 3'], unit: 'shader-editor' };
  assert.match(rowProblems(ROOT, 'd', { ...bare, gap }, lists).join('\n'),
    /does not say "not judged \(4op\):"/);
});
