// LEDGER 4tn: every tracked file that holds a rule line has a row in
// docs/rules-register, every row still quotes its line, and every row
// has its kinds, a reason or evidence. Planted faults prove the check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expandKinds, SERVICES } from './lib/rules-kinds.mjs';
import { ruleLines, sweep, sweepProblems, testTexts } from
  './lib/rules-sweep.mjs';
import { renderSweep, SWEEP } from './rules-register.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (k) => JSON.parse(fs.readFileSync(path.join(ROOT, SWEEP[k]),
  'utf8')).rows;
const rows = { files: read('files'), lines: read('lines') };

test('the sweep files are current', () => {
  const s = sweep(ROOT, testTexts(ROOT));
  for (const k of ['files', 'lines']) {
    assert.equal(fs.readFileSync(path.join(ROOT, SWEEP[k]), 'utf8'),
      renderSweep(s[k]), `${SWEEP[k]} is stale: rules-register.mjs build`);
  }
});

test('every file with a rule line has a row, and every row is true', () => {
  assert.deepEqual(sweepProblems(ROOT, rows), []);
});

test('an unknown subject id in a row is refused, in either form', () => {
  for (const s of ['all-but:ghost', 'all-but:website ghost', 'ghost']) {
    assert.throws(() => expandKinds(s), /unknown subject id: ghost/);
  }
  assert.equal(expandKinds('all-but:website seo-geo').length,
    SERVICES.length - 2);
});

test('every row has kinds from the pool subjects and a reason or proof', () => {
  for (const r of [...rows.files, ...rows.lines]) {
    const k = expandKinds(r.kinds);
    assert.ok(k.length && k.every((x) => SERVICES.includes(x)), r.kinds);
    if (r.check === 'review') assert.ok(r.reason?.length, JSON.stringify(r.id));
    else assert.ok(r.evidence?.length, JSON.stringify(r.id));
  }
});

test('planted: a rule line in markdown and in a code comment is found', () => {
  assert.equal(ruleLines('a.md', 'Fine.\nNever use stock photos.').length, 1);
  assert.equal(ruleLines('a.mjs', 'const x = 1;\n// must not call.\n'
    + 'if (must) {}').length, 1);
  assert.equal(ruleLines('a.md', 'Plain text only.').length, 0);
});

test('planted: a file with a rule line and no row fails', () => {
  const none = { files: [], lines: [] };
  assert.ok(sweepProblems(ROOT, none).some((p) => /no row/.test(p)));
});

test('planted: a row whose line changed fails', () => {
  const l = { ...rows.lines[0], words: ['not the line at all'] };
  assert.equal(sweepProblems(ROOT, { files: rows.files, lines: [l] })
    .filter((p) => /not the row/.test(p)).length, 1);
});
