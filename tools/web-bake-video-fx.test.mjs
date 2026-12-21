// The two later video-fx moves (motion blur and a CRT screen) reach a
// page through the assembler: a video-fx-clip block with that preset
// bakes an H.264 clip that differs from the client's own recording.
// Each test fails when the preset is not an option of the block.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { assemble } from './lib/web-assemble.mjs';

const ff = spawnSync('ffmpeg', ['-version']).status === 0;
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wvf-'));
const page = (preset) => `<!doctype html><html lang="en" dir="ltr"><head>`
  + `<title>T</title></head><body><h1>Hi</h1><div data-mf-block=`
  + `"video-fx-clip" data-mf-props='${JSON.stringify({ preset,
    input: 'assets/shop.mp4', maxWidth: 160 })}'>`
  + `<p>Our spice souk, Deira.</p></div></body></html>`;

function source() {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'assets'));
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
    'testsrc2=size=160x90:rate=12:duration=2', '-pix_fmt', 'yuv420p',
    path.join(dir, 'assets/shop.mp4')]);
  assert.equal(r.status, 0, String(r.stderr));
  return { dir, files: ['assets/shop.mp4'] };
}

/** Raw grey frames of a clip at one size. */
const grey = (file) => spawnSync('ffmpeg', ['-v', 'error', '-i', file,
  '-vf', 'scale=160:90', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'],
{ maxBuffer: 1 << 26 }).stdout;
const meanDiff = (a, b) => {
  const n = Math.min(a.length, b.length);
  let s = 0;
  for (let i = 0; i < n; i++) s += Math.abs(a[i] - b[i]);
  return s / n / 255;
};

for (const preset of ['motion-blur', 'crt']) {
  test(`video-fx-clip with ${preset} bakes a clip that differs from `
    + 'the recording', { skip: !ff }, async () => {
    const o = source();
    const r = await assemble(page(preset), o);
    assert.equal(r.ok, true, String(r.faults));
    const mp4 = r.baked[0].files.find((f) => f.endsWith('.mp4'));
    const out = path.join(o.dir, mp4);
    const probe = JSON.parse(spawnSync('ffprobe', ['-v', 'error',
      '-select_streams', 'v:0', '-show_entries',
      'stream=codec_name,pix_fmt', '-of', 'json', out]).stdout);
    assert.equal(probe.streams[0].codec_name, 'h264');
    const d = meanDiff(grey(out), grey(path.join(o.dir, 'assets/shop.mp4')));
    assert.ok(d > 0.002, `${preset}: mean difference ${d}`);
  });
}

test('a preset the block does not offer is refused in words',
  { skip: !ff }, async () => {
    const r = await assemble(page('sparkle'), source());
    assert.equal(r.ok, false);
    assert.match(String(r.faults), /sparkle|preset/);
  });
