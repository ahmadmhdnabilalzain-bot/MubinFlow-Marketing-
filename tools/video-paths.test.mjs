// LEDGER 4ot, 4ox: every place that cuts frames from a video is listed
// in org/video-paths.json with what becomes of them; a new one fails
// here until it is listed, and a path that sends frames to a model is
// `open`, debt that can only shrink.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const list = JSON.parse(fs.readFileSync('org/video-paths.json', 'utf8'));
const CUT = new RegExp('cutFrames|contactSheet|contact-sheet|frames:v|'
  + 'readThumbs|extractFrames|filmStills|theirStills|-vf.{0,20}fps=|'
  + 'fps=1');
const TEST = /(\.test\.|[\\/]tests?[\\/]|[\\/]dist[\\/]|node_modules)/;
const walk = (d, out = []) => {
  if (!fs.existsSync(d)) return out;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.next'].includes(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
};
const cutters = (files, read = (f) => fs.readFileSync(f, 'utf8')) => files
  .filter((f) => /\.(mjs|ts|tsx)$/.test(f) && !TEST.test(f))
  .filter((f) => CUT.test(read(f)));

/** Every source that cuts frames, as repository paths. */
const found = () => cutters(['tools', 'packages', 'apps'].flatMap((r) =>
  walk(r))).map((f) => f.split(path.sep).join('/')).sort();

const OPEN_DEBT = 0; // 4ox: no open path is left; never raise

test('4ot: every place that cuts frames is listed', () => {
  const have = new Set(list.paths.map((p) => p.path));
  assert.deepEqual(found().filter((f) => !have.has(f)), []);
});

test('4ot: a listed place still cuts frames (no stale row)', () => {
  assert.deepEqual(list.paths.map((p) => p.path)
    .filter((f) => !found().includes(f)), []);
});

test('4ot: every row has a status and a reason', () => {
  for (const r of list.paths) {
    assert.ok(['notes', 'not-claude', 'open', 'owner-5cn']
      .includes(r.status), r.path);
    assert.ok(r.why.length > 5, r.path);
  }
});

test('5cn: only the clean pool\'s picture tool may show stills', () => {
  assert.deepEqual(list.paths.filter((p) => p.status === 'owner-5cn')
    .map((p) => p.path), ['tools/clean-pool-pictures.mjs']);
});

test('4ox: the open paths can only shrink, and each is named', () => {
  const open = list.paths.filter((p) => p.status === 'open');
  assert.ok(open.length <= OPEN_DEBT, `${open.length} open`);
  const debt = JSON.parse(fs.readFileSync('org/ledger-debt.json', 'utf8'));
  assert.ok(debt.some((d) => d.id === '4ox') || open.length === 0,
    'open paths need the 4ox debt row');
});

test('4ox: a model never gets a film cut into frames', () => {
  const src = fs.readFileSync('tools/lib/claude-ask.mjs', 'utf8');
  assert.doesNotMatch(src, /filmFrames|FILM_FRAMES|frames:v/);
  const vf = fs.readFileSync('packages/viewer-av/src/frames.ts', 'utf8');
  assert.doesNotMatch(vf, /FILM_FRAMES/);
});

test('4ot: a planted new frame-cutting file is caught', () => {
  const fake = { 'tools/new-judge.mjs':
    "execFileSync('ffmpeg', ['-i', f, '-frames:v', '1', out]);" };
  const hit = cutters(Object.keys(fake), (f) => fake[f]);
  assert.deepEqual(hit, ['tools/new-judge.mjs']);
  const have = new Set(list.paths.map((p) => p.path));
  assert.equal(have.has(hit[0]), false); // unlisted: the first test fails
});

test('4ox: the notes rows really route (planted: a frame path)', () => {
  const src = fs.readFileSync('tools/pack-beat.mjs', 'utf8');
  assert.doesNotMatch(src, /frames:v/);
  assert.match(src, /scroll\.webm/);
});
