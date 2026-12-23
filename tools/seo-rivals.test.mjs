// LEDGER 4nj: the five search rivals and the capability matrix are in
// code, and this test fails on a rival row we neither hold nor list as
// a gap and on a dropped rival. The 30-day rule of the measured table
// is measured with dates of the test's own; the real table's age is a
// warning of `node tools/check-seo-rivals.mjs`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { checkSeoRivals, seoRivalsReport, text, RIVAL_HOSTS }
  from './lib/seo-rivals.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const load = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const real = () => ({ rivals: load('org/seo-rivals.json'),
  matrix: load('org/seo-matrix.json'),
  measured: load('lab/w-seo-beat/measured.json'), root: ROOT });
const on = (s) => Date.parse(s);
const fresh = on(real().measured.measuredOn) + 86400000;
const check = (mut, now = fresh) => {
  const o = real();
  mut(o);
  return checkSeoRivals({ ...o, now });
};
const has = (p, s) => assert.ok(p.some((x) => x.includes(s)),
  `${s} in ${JSON.stringify(p)}`);

test('4nj: the real rivals, matrix and measured table agree', () => {
  assert.deepEqual(check(() => {}), []);
});

test('4nj: the five named rivals are the five in the file', () => {
  const o = real();
  assert.deepEqual(o.rivals.rivals.map((r) => r.host).sort(),
    [...RIVAL_HOSTS].sort());
});

test('4nj: a dropped rival fails', () => {
  has(check((o) => { o.rivals.rivals = o.rivals.rivals.slice(1); }),
    'rival dropped: seosherpa.com');
});

test('4nj: a row a rival holds with no holder and no gap fails', () => {
  has(check((o) => { o.matrix.rows.push({ id: 'new-thing',
    capability: 'x', heldBy: ['mutant'], ours: [] }); }),
  'new-thing: held by a rival, no holder of ours, no gap');
});

test('4nj: a gap without a reason or unit fails', () => {
  has(check((o) => { o.matrix.gaps[0].unit = ''; }),
    'needs a reason and a unit');
});

test('4nj: a closed gap is not a holder', () => {
  has(check((o) => { o.matrix.gaps[0].status = 'closed'; }),
    'status closed');
});

test('4nj: a holder file that does not say it fails', () => {
  has(check((o) => { o.matrix.rows[0].ours[0].needle = 'zzqx-nothing'; }),
    'does not say "zzqx-nothing"');
  has(check((o) => { o.matrix.rows[0].ours[0].path = 'nope/none.md'; }),
    'holder missing nope/none.md');
});

test('4nj: a row nobody holds, or an unknown rival, fails', () => {
  has(check((o) => { o.matrix.rows[0].heldBy = []; }),
    'no rival holds it');
  has(check((o) => { o.matrix.rows[0].heldBy = ['ghost']; }),
    'unknown rival ghost');
});

test('4nj: an old real table is a warning, not a fault', () => {
  const late = fresh + 90 * 86400000;
  const got = seoRivalsReport({ ...real(), now: late });
  assert.deepEqual(got.problems, []);
  assert.deepEqual(got.warnings, ['measured table is older than 30 days']);
  assert.deepEqual(seoRivalsReport({ ...real(), now: fresh }).warnings, []);
});

test('4nj: any other fault stays a fault in the report', () => {
  const o = real();
  o.measured.rows.pop();
  assert.equal(seoRivalsReport({ ...o, now: fresh }).problems.length, 1);
});

test('4nj: the tool runs on the filed records and passes', () => {
  const out = execFileSync(process.execPath,
    [path.join(ROOT, 'tools/check-seo-rivals.mjs')], { encoding: 'utf8' });
  assert.match(out, /seo rivals: PASS/);
});

test('4nj: a measured table older than 30 days fails', () => {
  const day = 86400000;
  const t = on(real().measured.measuredOn);
  assert.deepEqual(check(() => {}, t + 30 * day), []);
  has(check(() => {}, t + 31 * day), 'older than 30 days');
  has(check(() => {}, t - 3 * day), 'in the future');
});

test('4nj: a measured table missing a site or its speed fails', () => {
  has(check((o) => { o.measured.rows.pop(); }),
    'no row for mubinflow.ae');
  has(check((o) => { o.measured.rows[0].speed = { error: 'x' }; }),
    'no speed for seosherpa.com');
});

test('4nj: split lines of a string read as one text', () => {
  assert.equal(text(['a', ['b', 'c']]), 'a b c');
});
