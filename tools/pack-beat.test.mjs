// The pack beat check's plumbing (LEDGER 4oa): the arguments, the
// pictures taken from a pack for each kind. The judging itself is in
// packages/logo-library/tests/judge.test.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ourPictures, parseArgs } from './pack-beat.mjs';

const pack = (kind, paths) => ({ spec: { kind }, files: paths.map((path) => ({
  path, data: new Uint8Array([1]) })) });

test('4oa: the arguments are read, an unknown one refused', () => {
  assert.deepEqual(parseArgs(['--row', 'x', '--round', '2']),
    { round: 2, jobs: 3, row: 'x' });
  assert.throws(() => parseArgs(['--nope']), /unknown argument/);
});

test('4oa: a suite shows its cover, logo slide and applications board', () => {
  const p = pack('suite', ['slides/01.png', 'slides/02.png', 'slides/03.png',
    'applications-board.png', 'logos/01-a-lockup.svg']);
  assert.deepEqual(ourPictures(p).map((f) => f.name),
    ['ours-1.png', 'ours-2.png', 'ours-3.png']);
});

test('4oa: a series shows the cover, the overview and a slide', () => {
  const p = pack('series', ['slides/01.png', 'slides/04.png',
    'overview-board.png']);
  assert.equal(ourPictures(p).length, 3);
});

test('4oa: a deck shows the cover, the overview sheet and a slide', () => {
  const p = pack('deck', ['slides/01.png', 'slides/04.png',
    'overview-sheet.png', 'overview-4x3.png']);
  assert.equal(ourPictures(p).length, 3);
});
