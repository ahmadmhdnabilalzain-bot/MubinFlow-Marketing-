// The logo beat check's plumbing (LEDGER 4oa): how a verdict is filed,
// how the arguments are read, how the stage of a capture is found. The
// judging itself is in packages/logo-library/tests/judge.test.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileVerdict, logoRows, parseArgs } from './logo-beat.mjs';
import { stageBox } from './lib/logo-stage.mjs';

const v = (row, round, outcome) => ({ row, logo: 'finch', round, outcome });

test('4oa: a verdict of the same row and round replaces the old one', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lb-'));
  try {
    fileVerdict(dir, v('amber-bird', 1, 'lose'));
    fileVerdict(dir, v('amber-bird', 1, 'win'));
    fileVerdict(dir, v('amber-bird', 2, 'lose'));
    const rec = JSON.parse(fs.readFileSync(path.join(dir, 'amber-bird.json'),
      'utf8'));
    assert.deepEqual(rec.rounds.map((r) => `${r.round}${r.outcome}`),
      ['1win', '2lose']);
    assert.equal(rec.latest, 'lose');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('4oa: the arguments are read, an unknown one refused', () => {
  assert.deepEqual(parseArgs(['--row', 'amber-bird', '--round', '2']),
    { round: 2, jobs: 4, row: 'amber-bird' });
  assert.throws(() => parseArgs(['--nope']), /unknown argument/);
});

test('4oa: the rows are the logo rows of the catalogue, each with a capture',
  () => {
    const rows = logoRows();
    assert.equal(new Set(rows.map((r) => r.slug)).size, 75);
    for (const r of rows) {
      assert.match(r.dir, /^lab\/w-hx-d[23]?\/shots\/logos\//);
    }
  });

test('4oa: the stage is the grey panel, found by colour', () => {
  const w = 300, h = 200, d = new Uint8Array(w * h * 4).fill(255);
  for (let y = 60; y < 160; y++) {
    for (let x = 40; x < 260; x++) {
      const i = (y * w + x) * 4;
      d[i] = d[i + 1] = d[i + 2] = 242;
    }
  }
  assert.deepEqual(stageBox(d, w, h), { x: 40, y: 60, w: 220, h: 100 });
  assert.equal(stageBox(new Uint8Array(w * h * 4).fill(255), w, h), null);
});
