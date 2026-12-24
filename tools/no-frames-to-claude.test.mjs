// LEDGER 4ox: no Claude call receives frames cut from a video; Claude
// reads the Gemini note and code-measured figures only. The one
// exception (4na) is a cropped still of an on-screen Arabic caption.
// A source file that both cuts frames and builds image input for a
// model must carry an `4ox-allowed:` line saying why, and be in the
// list below; a new one fails here until it is routed to notes.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { contentOf } from './lib/claude-ask.mjs';

const CUT = new RegExp('cutFrames|contactSheet|contact-sheet|frames:v|'
  + 'readThumbs|extractFrames|filmStills|theirStills|-vf.{0,20}fps=|'
  + 'fps=1');
const IMAGE = new RegExp('type: ?["\']image["\']|mime_type|mediaType|'
  + 'media_type|(?<!num_)images:');
const TEST = /(\.test\.|[\\/]tests?[\\/])/;
const SKIP = ['node_modules', 'dist', '.next', 'lab', 'jobs', '.git'];
const ALLOWED = {
  'packages/viewer-av/src/frames.ts': 'still',
  'packages/viewer-av/src/notes.ts': 'caption-crop',
  'packages/viewer-frames/src/frames.ts': 'still',
  'packages/viewer-frames/src/viewer.ts': 'still',
};
const walk = (d, out = []) => {
  if (!fs.existsSync(d)) return out;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (SKIP.includes(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
};
const feeders = (files, read = (f) => fs.readFileSync(f, 'utf8')) => files
  .filter((f) => /\.(mjs|ts|tsx)$/.test(f) && !TEST.test(f))
  .filter((f) => { const s = read(f); return CUT.test(s) && IMAGE.test(s); })
  .map((f) => f.split(path.sep).join('/')).sort();
const real = () => feeders(['tools', 'packages', 'apps', 'skills']
  .flatMap((r) => walk(r)));

test('4ox: no file feeds a model frames unless listed and marked', () => {
  assert.deepEqual(real().filter((f) => !(f in ALLOWED)), []);
});

test('4ox: every allowed exception is marked and still exists', () => {
  for (const f of Object.keys(ALLOWED)) {
    assert.match(fs.readFileSync(f, 'utf8'), /4ox-allowed: /, f);
  }
  assert.deepEqual(Object.keys(ALLOWED).filter((f) => !real().includes(f)),
    []);
});

test('4ox: a planted file that cuts frames for a model is caught', () => {
  const fake = { 'tools/new-judge.mjs': "ffmpeg('-frames:v', '1');\n"
    + "blocks.push({ type: 'image', source });" };
  assert.deepEqual(feeders(Object.keys(fake), (f) => fake[f]),
    ['tools/new-judge.mjs']);
  assert.equal('tools/new-judge.mjs' in ALLOWED, false);
});

test('4ox: a film reaches claude-ask only as a note, never frames', () => {
  const film = { name: 'rival.mp4', bytes: new Uint8Array([0, 0, 0, 24]) };
  assert.throws(() => contentOf('judge', [film], '/nonexistent-root'),
    /note|gap/i);
  const src = fs.readFileSync('tools/lib/claude-ask.mjs', 'utf8');
  assert.doesNotMatch(src, CUT);
});

test('4ox: the frame viewer refuses a film before any cut', () => {
  const v = fs.readFileSync('packages/viewer-frames/src/viewer.ts', 'utf8');
  const guard = v.indexOf('isStill(f.bytes)');
  const cut = v.indexOf('await cutFrames(');
  assert.ok(guard > 0 && cut > guard, 'the still check comes first');
  assert.match(v, /FILM_REFUSED/);
});

test('4ox: no tool answer hands film frames to a model (vision)', () => {
  const v = fs.readFileSync('packages/vision/src/collect.ts', 'utf8');
  const block = v.slice(v.indexOf('media_render:'),
    v.indexOf('media_make:'));
  assert.doesNotMatch(block, /"frames"|contactSheet/);
});
