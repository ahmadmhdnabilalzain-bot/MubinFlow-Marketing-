// LEDGER 4od: a picture the source refuses (bot check, 403) may be left
// out of a gate only when listed with date and reason; LEDGER 4ny: any
// other missing reference still stops the run.
import './lib/open-hold-for-tests.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readRefused, splitRefused } from './lib/refused.mjs';
import { ensureReferences } from './lib/ensure-references.mjs';

const rec = (p) => ({ path: p, date: '2026-12-17', reason: '403' });

test('split leaves out listed pictures and names them', () => {
  const s = splitRefused(['a', 'b', 'c'], [rec('b')]);
  assert.deepEqual(s.reach, ['a', 'c']);
  assert.deepEqual(s.refused, [rec('b')]);
});

test('a record with no reason throws', () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ref-')),
    'r.json');
  fs.writeFileSync(f, JSON.stringify({ refused: [
    { path: 'a', date: '2026-12-17' }] }));
  assert.throws(() => readRefused(f), /lacks reason/);
});

test('the shipped list holds both pictures', () => {
  const have = readRefused().map((r) => r.path);
  const dir = 'lab/w-visual-evidence/s/wearesocial/';
  for (const n of ['home-ar-d1.webp', 'home-ar-df.webp']) {
    assert.ok(have.includes(dir + n), n);
  }
});

test('an unlisted missing picture still stops the run', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ens-'));
  const p = 'lab/x/missing.png';
  const { reach } = splitRefused([p], [rec('other')]);
  await assert.rejects(ensureReferences({ pictures: reach },
    { root, env: { MF_REFERENCES_DIR: path.join(root, 'refs') } }),
  /references missing: .*not on disk and in no hash list/);
});
