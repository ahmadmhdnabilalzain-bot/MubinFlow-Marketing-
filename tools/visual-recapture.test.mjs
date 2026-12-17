import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jobs, namedFiles, shaLines } from './visual-recapture.mjs';

const ev = { entries: [
  { id: 'a', pages: [{ kind: 'home', url: 'https://a.test',
    pictures: ['lab/w-visual-evidence/shots/a/home-desktop-first.webp'] },
  { kind: 'case', url: 'https://a.test/c',
    pictures: [{ path: 'lab/owner-captures/x.webp', source: 'owner' }] }],
  aspects: { motion: { pictures: [], video: 'lab/w-visual-evidence/v.mp4' } } },
  { id: 'b', notSeen: { reason: 'wall' }, pages: [] },
] };

test('4mg recapture lists a job per own page only', () => {
  const j = jobs(ev);
  assert.equal(j.length, 1);
  assert.deepEqual([j[0].id, j[0].kind], ['a', 'home']);
  assert.equal(jobs(ev, 'b').length, 0);
});

test('4mg the sha256 list has the "<hex>  <path>" form', () => {
  const l = shaLines(['f.webp'], () => Buffer.from('x'));
  assert.match(l[0], /^[0-9a-f]{64} {2}f\.webp$/);
});

test('4mg named files are the ones that exist', () => {
  const f = namedFiles(ev, (p) => p.endsWith('.mp4'));
  assert.deepEqual(f, ['lab/w-visual-evidence/v.mp4']);
});
