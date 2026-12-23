// Generated film: a second take nobody could measure never replaces the
// measured one, and a voice that said the wrong words reaches the seat.
// Stand-ins only; nothing is sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { retake } from './lib/social-genfilm-takes.mjs';
import './lib/ts-load.mjs';
const { checkText } = await import('./lib/social-film.mjs');

/** A short first take, made again; `second` measures the second one. */
async function twice(second) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'af-take-'));
  const file = path.join(dir, 'p1-s1.mp4');
  fs.writeFileSync(file, 'one');
  const d = { ladder: () => ({ step: 'rewrite-one-thing' }),
    probe: async (f) => (f.endsWith('-take2.mp4') ? second()
      : { frames: 30, lengthMs: 1000 }) };
  const r = await retake({ s: { id: 'S1', seconds: 5, scene: 'a' },
    got: { bytes: Buffer.from('one'), costUsd: 1 }, file, id: 'p1', d,
    make: async () => ({ bytes: Buffer.from('two'), costUsd: 1 }) });
  return { kept: fs.readFileSync(file, 'utf8'), r };
}

test('a second take that cannot be measured is not kept', async () => {
  const { kept, r } = await twice(() => { throw new Error('corrupt'); });
  assert.equal(kept, 'one');
  assert.deepEqual(r.takes.map((t) => t.kept), [true, false]);
});

test('a measured, better second take is kept', async () => {
  const { kept } = await twice(() => ({ frames: 150, lengthMs: 5000 }));
  assert.equal(kept, 'two');
});

test('a voice that failed its check is told to the seat', () => {
  const said = checkText({ checks: {}, voice: { check: { verdict: 'fail',
    reason: 'heard other words' } } });
  assert.match(said, /voice against the script: fail \(heard other words\)/);
  assert.doesNotMatch(checkText({ checks: {} }), /voice against/);
});
