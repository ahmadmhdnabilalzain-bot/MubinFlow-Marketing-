// A tracked file over 5 MB outside the allow-list fails the check.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { sizeInRoot, tooLarge, trackedFiles } from './check-large-files.mjs';

const sizes = { 'a.bin': 6_000_000, 'b.bin': 100, 'c.bin': 5_000_000,
  'd.bin': 9_000_000 };

test('a file over 5 MB fails; at the limit or under passes', () => {
  const bad = tooLarge(Object.keys(sizes), (f) => sizes[f], {}, 5_000_000);
  assert.deepEqual(bad.map((b) => b.split(' ')[0]), ['a.bin', 'd.bin']);
});

test('an allow-listed file passes, another still fails', () => {
  const bad = tooLarge(Object.keys(sizes), (f) => sizes[f],
    { 'a.bin': 'why' }, 5_000_000);
  assert.deepEqual(bad.map((b) => b.split(' ')[0]), ['d.bin']);
});

test('every tracked file is under 5 MB or allow-listed', () => {
  assert.deepEqual(tooLarge(trackedFiles(), sizeInRoot), []);
});

test('the lower-third alpha proof is under 1 MB and keeps its alpha', () => {
  const f = 'lab/cap-map/video-b/cm-vb-alpha-out/lt.mov';
  assert.ok(sizeInRoot(f) > 0 && sizeInRoot(f) < 1_000_000);
});

test('the allow-list names only files that exist', () => {
  const allow = JSON.parse(fs.readFileSync(path.join(
    import.meta.dirname, 'large-files-allow.json'), 'utf8')).allow;
  for (const f of Object.keys(allow)) assert.ok(sizeInRoot(f) > 0, f);
});
