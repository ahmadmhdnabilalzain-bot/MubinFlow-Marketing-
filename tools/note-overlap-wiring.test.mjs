// LEDGER 4pk: the overlap check is not only built, it is wired at
// every point that accepts a film spec, script or prompt, and an
// acceptance point that skips it fails here. Real repo files only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { allNotes, noteOverlap, refuseCopiedNote, noteText }
  from './lib/note-overlap.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

// Each acceptance point: file, and the call that must be in it.
const POINTS = [
  ['packages/motion-html/src/walkthrough/compile.ts',
    /^\s*refuseCopiedWalkthrough\(spec, notes\);/m],
  ['packages/media-gen/src/prepare.ts',
    /refuseCopied\(\[s\.sheet\.prompt\]/],
  ['packages/media-gen/src/fal-run.ts',
    /refuseCopied\(promptsOf\(input\), o\.check\)/],
  ['tools/walkthrough.mjs',
    /marketingWalkthrough\(t, spec, undefined, notes\)/],
  ['tools/lib/preview-image.mjs', /noteCheck\(d\)/],
];

test('4pk: every acceptance point calls the overlap check', () => {
  for (const [file, re] of POINTS) {
    assert.match(read(file), re, `${file} skips the 4pk check`);
  }
});

test('4pk: the check is required, never optional, in the spec path', () => {
  const c = read('packages/motion-html/src/walkthrough/compile.ts');
  assert.doesNotMatch(c, /notes\?: NoteCheck/, 'notes became optional');
  assert.doesNotMatch(c, /if \(notes\) refuseCopied/, 'check is skippable');
  const t = read('packages/motion-html/src/templates/walkthrough.ts');
  assert.doesNotMatch(t, /notes\?: NoteCheck/, 'notes became optional');
  const g = read('packages/media-gen/src/copy-guard.ts');
  assert.match(g, /if \(!check\) return refuse/, 'a missing check passes');
});

test('4pk: no film path calls a plan without the check', () => {
  // any new caller of the walkthrough compile path must pass notes.
  const hits = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name === 'dist') continue;
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (/\.(ts|tsx|mjs)$/.test(e.name)
        && !/tests?\/|\.test\./.test(f)
        && /compileWalkthrough\(/.test(fs.readFileSync(f, 'utf8'))) {
        hits.push(path.relative(ROOT, f));
      }
    }
  };
  walk(path.join(ROOT, 'packages'));
  walk(path.join(ROOT, 'tools'));
  assert.deepEqual(hits.sort(), [
    'packages/motion-html/src/templates/walkthrough.ts',
    'packages/motion-html/src/walkthrough/compile.ts']);
});

test('4pk: a copied reference note is refused, own words pass', () => {
  const notes = allNotes(ROOT);
  assert.ok(notes.length > 0, 'the real reference notes are on file');
  const copied = noteText(notes[0]).split(/\s+/).slice(0, 60).join(' ');
  assert.throws(() => refuseCopiedNote(copied, notes), /4pk/);
  const own = 'A slow push towards the client counter at the shop, '
    + 'then the phone lights up with a booked appointment card.';
  assert.ok(noteOverlap(own, notes).share <= 0.1);
});
