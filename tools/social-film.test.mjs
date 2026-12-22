// Reels and stories come out as video in the social order (LEDGER 4vy,
// R3): the seam sends a reel or a story to the studio's render and a
// post to the picture; a motion the studio would refuse is refused in
// words and goes back to the writer before any picture or render; a
// failed render is recorded on the piece and the order goes on; the
// creative director is given the film. Stand-in model steps (4sm); the
// last case renders for real when the studio can.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/social-film-cases.mjs'], { cwd: root, encoding: 'utf8' });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('a reel and a story go to the render, a post to the picture', () => {
  const x = got.routes;
  assert.equal(x.ok, true);
  assert.deepEqual(x.rendered, ['p2', 'p3']);
  // pieces are made side by side: which asks first is no promise
  assert.deepEqual([...x.ratios].sort(), ['4:5', '9:16', '9:16']);
  assert.deepEqual(x.films, [null, 'p2.mp4', 'p3.mp4']);
  assert.deepEqual(x.files, [['p1.png'], ['p2.mp4', 'p2.png'],
    ['p3.mp4', 'p3.png']]);
  assert.equal(x.deliveredOk, true);
});
test('the writer is given the catalogue summary', () => {
  assert.equal(got.routes.catalogue, 'THE CATALOGUE SUMMARY');
});
test('the creative director is given the film as words: its path, '
  + 'its measures and its written description, no contact sheet', () => {
  assert.deepEqual(got.routes.seatFilm[0], ['description', 'file',
    'frames', 'height', 'lengthMs', 'width']);
  assert.deepEqual(got.routes.seatPaths, [true, true]);
  assert.equal(got.routes.seatWords, 'WRITTEN DESCRIPTION of p2.mp4');
  assert.equal(got.routes.approved, true);
});
for (const [k, words] of [['template', /not one line on one template/],
  ['purpose', /beat 2 has no purpose/],
  ['figure', /holds a figure the order's facts do not/],
  ['missing', /a motion piece is a short story film/]]) {
  test(`planted: a ${k} motion is refused in words and goes back to `
    + 'the writer before any render', () => {
    const x = got[`ref-${k}`];
    assert.equal(x.repairs, 1);
    assert.match(x.reasons, words);
    assert.equal(x.ok, true);
    assert.equal(x.renderedAfterFix, 1);
  });
}
test('planted: a writer that never fixes the motion gets the set '
  + 'refused, with nothing made', () => {
  const x = got.stuck;
  assert.equal(x.ok, false);
  // the reason carries its `motion:` source since the script check joined
  assert.match(x.message,
    /cannot be made as a video: motion: a motion piece is a short story/);
  assert.deepEqual([x.repairs, x.pictures, x.renders], [2, 0, 0]);
});
test('planted: a post that carries motion is sent back, never rendered',
  () => {
    assert.match(got.postMotion.reasons, /a post is a picture/);
    assert.equal(got.postMotion.renders, 0);
    assert.deepEqual(got.postMotion.files, ['p1.png']);
  });
test('planted: a failed render is recorded on the piece and the order '
  + 'goes on', () => {
  const x = got.fails;
  assert.equal(x.ok, true);
  assert.equal(x.count, 2);
  assert.deepEqual(x.film, { error: 'the studio failed' });
  assert.deepEqual(x.files, ['p1.png']);
  assert.deepEqual(x.seatSaw, { error: 'the studio failed' });
  assert.equal(x.delivered, true);
});

test('a layout fault never reopens an approved script: the render is '
  + 'tried again and the writer is not asked', () => {
  assert.equal(got.approved.repairs, 0);
  assert.equal(got.approved.renders, 2);
  assert.match(got.approved.error, /4\.5 to 1/);
});

// the real render, when the studio can (Chromium and its fonts)
const studio = new URL('../packages/studio/assets/fonts/'
  + 'IBMPlexSans-Bold.woff2', import.meta.url).pathname;
const real = spawnSync('which', ['ffprobe']).status === 0
  && fs.existsSync(studio);
test('a real render: 1080x1920 from a catalogue component', {
  skip: !real && 'the studio assets are not fetched', timeout: 280_000,
}, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'film-real-'));
  const run = spawnSync(process.execPath, ['--import', 'tsx', '-e', `
    const m = await import('${root}tools/lib/social-motion.mjs');
    const { standInPng } = await import('${root}tools/lib/social-pictures.mjs');
    const r = await m.renderMotion({ plate: standInPng(64), id: 't',
      dir: '${dir}', motion: { family: 'type-in-motion',
        component: 'headline', props: { text: { text: 'Bread.',
          lang: 'en' }, size: 150, build: 'word', y: 0.4 } } });
    console.log(JSON.stringify(r));`], { cwd: root, encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  const out = JSON.parse(run.stdout.trim().split('\n').at(-1));
  assert.equal(out.ok, true, out.message);
  const p = spawnSync('ffprobe', ['-v', 'error', '-show_entries',
    'stream=width,height,nb_frames', '-of', 'json', out.film],
  { encoding: 'utf8' });
  const s = JSON.parse(p.stdout).streams[0];
  assert.deepEqual([s.width, s.height, Number(s.nb_frames)],
    [1080, 1920, 150]);
  assert.ok(fs.statSync(out.sheet).size > 1000);
});
test('a render the studio refuses goes back to the writer in words; '
  + 'the repaired motion is rendered', () => {
  const x = got.contrast;
  assert.equal(x.ok, true);
  assert.equal(x.repairs, 1);
  assert.match(x.reason, /the studio refused the render: .*4\.5 to 1/);
  assert.equal(x.renders, 2);
  assert.equal(x.film, 'p1.mp4');
  assert.equal(x.error, undefined);
});
