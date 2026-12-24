// The export choice of a website order (CAP-BAKE-EXPORTS): the intake
// answer reads into a format, a width and a frame rate; the build's
// own files are the proof it reaches the bake. Each test fails when
// the choice cannot get from the order to the hand-off folder.
import test from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { CLIENT_MAX_WIDTH, exportName, exportsOf, formatsOf,
  parseExports } from './lib/web-exports.mjs';
import { assemble } from './lib/web-assemble.mjs';
import { buildMaker } from './lib/website-build-maker.mjs';
import { openGate } from './lib/pre-make.mjs';

const have = fs.existsSync('/opt/pw-browsers/chromium')
  || process.env.CHROMIUM_PATH;
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wex-'));
const page = (props) => `<!doctype html><html lang="en" dir="ltr"><head>`
  + '<title>T</title></head><body><h1>Hi</h1><div data-mf-block='
  + `"scene-sequence" data-mf-props='${JSON.stringify(props)}'><p>Our `
  + 'spice souk, Deira.</p></div></body></html>';

test('the client\'s words read into format, width and frame rate', () => {
  assert.deepEqual(parseExports('WebM, 1920, 120 fps'), { format: 'webm',
    width: 1920, fps: 60, words: 'WebM, 1920, 120 fps',
    reason: 'a clip runs at 30 to 60 frames a second; made at 60' });
  const two = parseExports('mp4 and webm at full hd, 60 frames a second');
  assert.deepEqual([two.format, two.width, two.fps], ['both', 1920, 60]);
  assert.deepEqual(formatsOf(two), ['mp4', 'webm']);
  const bare = parseExports('a video please');
  assert.deepEqual([bare.format, bare.width, bare.fps], ['mp4', 1920, 30]);
  for (const none of ['none', 'No', ' page clip only. ', '', null]) {
    assert.equal(parseExports(none), null, String(none));
  }
});

test('an order holds its choice as the chat floor answer or a '
  + 'recorded brief\'s own field', () => {
  const dir = tmp();
  const f = (n, v) => { const p = path.join(dir, n);
    fs.writeFileSync(p, JSON.stringify(v)); return p; };
  const chat = { intake: { kind: 'chat', file: f('c.json', { floor: {
    exports: { value: 'webm 4k 120 fps', at: 'x' } } }) } };
  assert.equal(exportsOf(chat).width, 1920);
  const stand = { intake: { file: f('s.json', { exports: 'mp4 1280 24' }) } };
  assert.equal(exportsOf(stand).width, 1280);
  const none = { intake: { kind: 'chat', file: f('n.json', { floor: {} }) } };
  assert.equal(exportsOf(none), null);
  assert.equal(exportsOf({}), null);
});

test('the export file is named by its width and frame rate', () => {
  const e = parseExports('webm 4k 120 fps');
  assert.equal(exportName('abc', e, 'webm'), 'scene-abc-1920w-60fps.webm');
});

test('4K is not offered: any spelling is made at 1920, with the '
  + 'reason (4wf); 1920 and 1280 are unchanged', () => {
  assert.equal(CLIENT_MAX_WIDTH, 1920);
  for (const w of ['4k', 'UHD', '2160p', '3840', 'mp4 4K 60 fps']) {
    const e = parseExports(w);
    assert.equal(e.width, 1920, w);
    assert.equal(e.reason, '4K is not offered yet; made at 1920', w);
  }
  for (const [w, px] of [['1920', 1920], ['full hd', 1920],
    ['1280', 1280], ['hd', 1280]]) {
    const e = parseExports(w);
    assert.equal(e.width, px, w);
    assert.equal(e.reason, undefined, w);
  }
});

test('the export question names 1280 and 1920 and no 4K', () => {
  const j = JSON.parse(fs.readFileSync(path.join(path.dirname(
    new URL(import.meta.url).pathname), '../org/intake/website.json'),
  'utf8'));
  const q = JSON.stringify(j).match(/"id": ?"exports"[\s\S]*?"id":/)[0];
  assert.match(q, /1280/);
  assert.match(q, /1920/);
  assert.doesNotMatch(q, /4K|2160|3840/i);
});

const probe = (f) => JSON.parse(spawnSync('ffprobe', ['-v', 'error',
  '-count_frames', '-select_streams', 'v:0', '-show_entries',
  'stream=codec_name,width,height,nb_read_frames,r_frame_rate', '-of',
  'json', f]).stdout).streams[0];

test('scene-sequence with an export choice files each format in '
  + 'handoff/exports, probed', { skip: !have }, async () => {
  // A small size given directly, for speed; a client's words are only
  // ever read as 1280 or 1920 (5ay).
  const o = { dir: tmp(), files: [], exports: { format: 'both',
    width: 320, fps: 60, words: 'mp4 and webm' } };
  const r = await assemble(page({ looks: ['jade-flute-glass-001',
    'ember-rays-011'], shotSeconds: 1, joinSeconds: 0.3, width: 320 }), o);
  assert.equal(r.ok, true, r.faults);
  const ex = r.baked[0].exports;
  assert.deepEqual(ex.map((x) => x.format), ['mp4', 'webm']);
  for (const x of ex) {
    assert.match(x.file, /^handoff\/exports\/scene-.*-320w-60fps\./);
    const p = probe(path.join(o.dir, x.file));
    assert.equal(p.width, 320);
    assert.equal(Number(p.nb_read_frames), x.frames);
    assert.equal(p.codec_name, x.format === 'webm' ? 'vp9' : 'h264');
  }
  // the page clip stays the page clip: MP4, 320 here, 30 fps
  const clip = r.baked[0].files.find((f) => f.startsWith('baked/')
    && f.endsWith('.mp4'));
  assert.equal(probe(path.join(o.dir, clip)).r_frame_rate, '30/1');
  assert.doesNotMatch(r.html, /handoff\/exports/);
});

test('an export the package refuses is refused before anything is '
  + 'drawn, with its reasons', { skip: !have }, async () => {
  const o = { dir: tmp(), files: [], exports: { format: 'mp4',
    width: 3840, fps: 100 } };
  const r = await assemble(page({ looks: ['jade-flute-glass-001',
    'ember-rays-011'], width: 320 }), o);
  assert.equal(r.ok, false);
  assert.match(r.faults.join(), /export you asked for is refused: .*fps 100 /);
  assert.equal(fs.existsSync(path.join(o.dir, 'handoff')), false);
});

test('the build step tells the maker to place the scene clip when '
  + 'the order holds an export choice, and only then', async () => {
  const dir = tmp();
  const intake = (v) => { const p = path.join(dir, 'i.json');
    fs.writeFileSync(p, JSON.stringify({ brief: {}, ...v })); return p; };
  const concept = { id: 'c1', centralIdea: 'one idea', palette: ['112233'],
    layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' };
  const make = (v) => buildMaker({ live: false, premake: openGate(),
    read: () => ({ body: { landingConcepts: [concept] } }) })({ jobNumber:
    'J', file: path.join(dir, 'order.json'), order: { records: [{
      artifact: 'website-concept', files: ['c.json'] }], picks: [{
      concept: 'c1' }], intake: { file: intake(v) } } });
  const asked = await make({ exports: 'WebM, 1920, 120 fps' });
  assert.match(asked.plan.task, /own video file of a shader scene/);
  assert.match(asked.plan.task, /webm, 1920 px wide, 60 frames/);
  assert.match(asked.plan.task, /place the block scene-sequence/);
  const none = await make({});
  assert.doesNotMatch(none.plan.task, /own video file/);
});
