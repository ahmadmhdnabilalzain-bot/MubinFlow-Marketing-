// parity-alpha-hevc (A05b): an order that gives a folder of cut-out
// frames gets its loop made by the build: the VP9 alpha WebM, the image
// sequence, and a HEVC alpha .mov only where an encoder for it exists.
// Real ffmpeg, real frames with alpha (made in code). Where there is no
// HEVC alpha encoder (any Linux runner) the test says so and checks that
// the mov is left out with its reason, never faked.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { register } from 'tsx/esm/api';
import { assemble } from './lib/web-assemble.mjs';

register();
const { makeRingFrames } = await import(
  '../packages/edit/tests/support/alpha-frames.ts');
const hasEnc = /hevc_videotoolbox/.test(spawnSync('ffmpeg',
  ['-hide_banner', '-encoders'], { encoding: 'utf8' }).stdout);

async function order(extraProps = {}, n = 12) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wpa-'));
  fs.mkdirSync(path.join(dir, 'media/ring'), { recursive: true });
  await makeRingFrames(path.join(dir, 'media/ring'), n);
  fs.writeFileSync(path.join(dir, 'media/poster.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg"/>');
  const files = fs.readdirSync(dir, { recursive: true }).filter((f) =>
    fs.statSync(path.join(dir, f)).isFile());
  const props = { alt: 'A gold ring', poster: 'media/poster.svg', webm: '',
    mov: '', frames: 'media/ring', fps: 30, ...extraProps };
  const html = '<!doctype html><html lang="en" dir="ltr"><head>'
    + '<title>T</title></head><body><h1>Hi</h1>'
    + `<div data-mf-block="alpha-loop" data-mf-props='${
      JSON.stringify(props)}'><img src="media/poster.svg" alt="A gold ring">`
    + '</div></body></html>';
  return { dir, files, html };
}

test('frames in the order become a WebM with alpha, a sequence and '
  + 'the mov where an encoder exists', async () => {
  const o = await order();
  const r = await assemble(o.html, o);
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  const made = fs.readdirSync(path.join(o.dir, 'media'), { recursive: true })
    .map(String);
  assert.ok(made.some((f) => /alpha-[0-9a-f]{8}\/loop\.webm$/.test(f)));
  assert.ok(made.some((f) => /loop-seq\/0001\.webp$/.test(f)));
  const webm = made.find((f) => f.endsWith('loop.webm'));
  const probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries',
    'stream=codec_name:stream_tags=alpha_mode', '-of', 'default=nw=1',
    path.join(o.dir, 'media', webm)], { encoding: 'utf8' }).stdout;
  assert.match(probe, /codec_name=vp9/);
  assert.match(probe, /alpha_mode=1/);
  assert.match(r.html, /alpha-[0-9a-f]{8}\/loop\.webm/);
  const mov = made.find((f) => f.endsWith('loop.mov'));
  if (hasEnc) assert.ok(mov, 'an encoder exists, so the mov is made');
  else {
    assert.equal(mov, undefined, 'no HEVC alpha encoder: no mov, no fake');
    assert.match(r.html, /no\\u0020HEVC\\u0020alpha\\u0020encoder/);
  }
});

test('a folder with fewer than two frames is refused in words',
  async () => {
    const o = await order({}, 12);
    for (const f of o.files.filter((x) => /ring\/000[2-9]|ring\/001/
      .test(x))) fs.rmSync(path.join(o.dir, f));
    const files = o.files.filter((f) => fs.existsSync(path.join(o.dir, f)));
    const r = await assemble(o.html, { dir: o.dir, files });
    assert.equal(r.ok, false);
    assert.match(r.faults.join(' | '), /at least two PNG frames/);
  });

test('frames that carry no alpha are refused', async () => {
  const o = await order();
  const bad = path.join(o.dir, 'media/flat');
  fs.mkdirSync(bad);
  spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i',
    'color=red:s=64x64:r=4', '-frames:v', '4', '-pix_fmt', 'rgb24',
    path.join(bad, '%04d.png')]);
  const files = [...o.files, ...fs.readdirSync(bad).map((f) =>
    `media/flat/${f}`)];
  const html = o.html.replace('media/ring', 'media/flat');
  const r = await assemble(html, { dir: o.dir, files });
  assert.equal(r.ok, false);
  assert.match(r.faults.join(' | '), /refused/);
});

test('a bad fps is refused', async () => {
  const o = await order({ fps: 0 });
  const r = await assemble(o.html, o);
  assert.equal(r.ok, false);
});
