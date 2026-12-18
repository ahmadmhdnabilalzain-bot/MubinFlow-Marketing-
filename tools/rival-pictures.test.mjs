// LEDGER 4mg: no picture of a rival is committed. The evidence file
// names rival pictures; none of them, and no side-by-side with a rival
// crop, may be tracked by git (the public repository).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const IMG = /\.(png|webp|jpe?g|gif|avif)$/i;
const PIC = /\.(png|webp|jpe?g|gif|avif|mp4|webm)$/i;
const RIVAL_NAME = /(^|\/)rival[^/]*$/i;

export function trackedRivalPictures(tracked, ev) {
  const named = new Set();
  for (const e of ev.entries ?? []) {
    for (const p of e.pictures ?? []) named.add(p);
    for (const a of Object.values(e.aspects ?? {})) {
      for (const p of a.pictures ?? []) named.add(p);
    }
  }
  return tracked.filter((f) => (PIC.test(f) && RIVAL_NAME.test(f))
    || IMG.test(f) && (named.has(f)
    || /(^|\/)(rivals|side-by-side)\//.test(f)
    || /(^|\/)(side|vs)-[^/]*$/.test(f)
    || /w-visual-evidence\/shots\//.test(f)));
}

const tracked = () => execFileSync('git', ['ls-files'],
  { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n');

test('4mg: no rival picture is tracked by git', () => {
  const ev = JSON.parse(fs.readFileSync('org/visual-evidence.json',
    'utf8'));
  assert.deepEqual(trackedRivalPictures(tracked(), ev), []);
});

test('4mg: a planted rival picture is caught', () => {
  const ev = { entries: [{ id: 'x', pictures: ['lab/a/x.webp'] }] };
  assert.deepEqual(trackedRivalPictures(['lab/a/x.webp', 'b.md'], ev),
    ['lab/a/x.webp']);
  assert.deepEqual(trackedRivalPictures(
    ['lab/c/side-by-side/y.png', 'lab/c/rivals/z.jpg', 'ours.png'], ev),
  ['lab/c/side-by-side/y.png', 'lab/c/rivals/z.jpg']);
});

test('4mg: a picture named side- or vs- is caught in any folder', () => {
  const ev = { entries: [] };
  assert.deepEqual(trackedRivalPictures(
    ['lab/u/shots/side-retail-en.jpg', 'x/vs-ours.png', 'x/sidebar.png',
      'x/side-notes.md'], ev),
  ['lab/u/shots/side-retail-en.jpg', 'x/vs-ours.png']);
});

test('4mg: a picture named rival* is caught in any folder', () => {
  const ev = { entries: [] };
  assert.deepEqual(trackedRivalPictures([
    'lab/x/pairs/cap--r1/rival.png', 'a/rival-2.webp', 'a/rival.mp4',
    'a/rival.png.sha256', 'a/rival.json', 'a/arrival.png'], ev),
  ['lab/x/pairs/cap--r1/rival.png', 'a/rival-2.webp', 'a/rival.mp4']);
});
