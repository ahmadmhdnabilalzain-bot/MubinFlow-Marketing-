import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { exportReview, colourOnly, askedFaults } from
  './lib/export-review.mjs';
import { flashPatch, W, H, runsOf } from './lib/export-scan.mjs';
import { webFaults } from './lib/export-probe.mjs';
import { TAG_709 } from './lib/rec709.mjs';

const CLI = fileURLToPath(new URL('./export-review.mjs', import.meta.url));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'export-'));
const f = (n) => path.join(dir, n);
const T709 = ['-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-colorspace', 'bt709', '-color_range', 'tv'];
const T601 = ['-color_primaries', 'smpte170m', '-color_trc', 'smpte170m',
  '-colorspace', 'smpte170m', '-color_range', 'tv'];
// newer ffmpeg takes a frame's colour from the filter graph
const S709 = ['-vf', TAG_709, ...T709];
const S601 = ['-vf', 'setparams=color_primaries=smpte170m:color_trc='
  + 'smpte170m:colorspace=smpte170m:range=tv', ...T601];

function ff(...args) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args],
    { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
}
const lav = (spec) => ['-f', 'lavfi', '-i', spec];
const tone = (v) => lav(`sine=frequency=440:duration=2:sample_rate=48000,`
  + `volume=${v}`);
const enc = ['-c:v', 'libx264', '-pix_fmt', 'yuv420p'];

before(() => {
  const pic = 'testsrc2=s=320x180:r=30:d=2';
  ff(...lav(pic), ...tone(0.1), ...enc, ...S709, '-c:a', 'aac', '-ar',
    '48000', '-ac', '2', f('good.mp4'));
  ff(...lav(pic), ...lav('sine=d=2:sample_rate=44100'), '-c:v', 'libx264',
    '-pix_fmt', 'yuv444p', '-c:a', 'aac', '-ac', '1', f('bad.mp4'));
  ff(...lav(pic), ...enc, ...S601, f('t601.mp4'));
  ff('-i', f('t601.mp4'), '-c', 'copy', ...T709, f('conflict.mp4'));
  ff(...lav('color=c=0x202020:s=640x360:r=30:d=2,drawbox=x=100:y=100:'
    + "w=40:h=40:color=white:t=fill:enable='eq(n,20)'"), ...enc,
  f('flash.mp4'));
  ff(...lav('color=c=0x303030:s=320x180:r=30:d=1'),
    ...lav('testsrc2=s=320x180:r=30:d=1'),
    ...lav('color=c=black:s=320x180:r=30:d=1'), '-filter_complex',
    '[0][1][2]concat=n=3:v=1:a=0', ...enc, f('flat.mp4'));
  ff(...lav('testsrc2=s=320x180:r=30:d=3'), '-vf',
    "select='lt(mod(n,10),3)'", '-fps_mode', 'vfr', ...enc, f('vfr.mp4'));
  ff(...lav(pic), ...tone(8), ...enc, ...S709, '-c:a', 'aac', '-ar',
    '48000', '-ac', '2', f('loud.mp4'));
  ff(...lav(pic), ...enc, ...S709, f('mute.mp4'));
});
after(() => fs.rmSync(dir, { recursive: true, force: true }));

test('a clean web master passes with no errors', async () => {
  const r = await exportReview(f('good.mp4'), { web: true, fps: 30,
    size: '320x180', seconds: 2 });
  assert.deepEqual(r.errors, []);
  assert.equal(r.frames, 60);
  assert.equal(r.audio.channels, 2);
  assert.equal(r.headers.container.colour_primaries, 1);
  assert.equal(r.headers.firstPicture.video_full_range_flag, 0);
});

test('a file off the web master lists every difference', async () => {
  const r = await exportReview(f('bad.mp4'), { web: true });
  const text = r.errors.join('\n');
  assert.match(text, /pix_fmt is yuv444p/);
  assert.match(text, /color_primaries is unspecified|color_primaries is/);
  assert.match(text, /Audio channels is 1/);
  assert.match(text, /Audio sample_rate is 44100/);
});

test('without --web the web master is not asked for', async () => {
  assert.deepEqual((await exportReview(f('bad.mp4'),
    {})).errors, []);
});

test('tags that disagree between container and picture are found',
  async () => {
    const r = await exportReview(f('conflict.mp4'), { web: true,
      silent: true });
    assert.ok(r.errors.some((e) => /first picture tags/.test(e)),
      r.errors.join('\n'));
  });

test('colour-only reads a short proof and flags a Rec.601 tagging', () => {
  assert.deepEqual(colourOnly(f('good.mp4')).errors, []);
  const bad = colourOnly(f('t601.mp4'));
  assert.ok(bad.errors.length > 0);
  assert.throws(() => colourOnly(f('flat.mp4').replace('flat', 'nope')));
});

test('a one-frame patch is found and located', async () => {
  const r = await exportReview(f('flash.mp4'), { silent: true });
  assert.equal(r.inspect.localFlashes.length >= 1, true);
  const hit = r.inspect.localFlashes[0];
  assert.equal(hit.frame, 20);
  assert.ok(hit.at[0] > 0.1 && hit.at[0] < 0.2, `x ${hit.at[0]}`);
});

test('flashPatch ignores a patch under four pixels square', () => {
  const quiet = new Uint8Array(W * H).fill(50);
  const lit = Uint8Array.from(quiet);
  for (let y = 10; y < 13; y += 1) for (let x = 10; x < 13; x += 1) {
    lit[y * W + x] = 255;
  }
  assert.equal(flashPatch(quiet, lit, quiet), null);
  for (let y = 10; y < 14; y += 1) for (let x = 10; x < 14; x += 1) {
    lit[y * W + x] = 255;
  }
  assert.deepEqual(flashPatch(quiet, lit, quiet), [round(10 / W),
    round(10 / H)]);
});
const round = (n) => Math.round(n * 1000) / 1000;

test('flat frames at the start and the end are listed as runs', async () => {
  const r = await exportReview(f('flat.mp4'), { silent: true });
  const runs = r.inspect.flatRuns;
  assert.equal(runs.length, 2);
  assert.equal(runs[0][0], 0);
  assert.equal(runs[1][1], r.frames - 1);
});

test('irregular presentation times fail a constant-rate ask only',
  async () => {
    const free = await exportReview(f('vfr.mp4'), { silent: true });
    assert.ok(free.inspect.irregularTimes.length > 0);
    assert.deepEqual(free.errors, []);
    const asked = await exportReview(f('vfr.mp4'), { silent: true,
      fps: 30 });
    assert.ok(asked.errors.some((e) => /Irregular presentation/.test(e)));
  });

test('a peak over the chosen ceiling is an error, under it is not',
  async () => {
    const low = await exportReview(f('loud.mp4'), { maxPeak: -6 });
    assert.ok(low.errors.some((e) => /dBTP, over -6/.test(e)),
      low.errors.join());
    const fine = await exportReview(f('loud.mp4'), {});
    assert.ok(!fine.errors.some((e) => /dBTP/.test(e)));
    assert.ok(fine.advice.some((e) => /LUFS/.test(e)));
  });

test('no audio is an error unless silence was asked for', async () => {
  const a = await exportReview(f('mute.mp4'), {});
  assert.ok(a.errors.some((e) => /No audio stream/.test(e)));
  assert.deepEqual((await exportReview(f('mute.mp4'),
    { silent: true })).errors, []);
});

test('size, rate, length and minimum are checked when asked', () => {
  const p = { fps: 30, video: { width: 320, height: 180 } };
  assert.deepEqual(askedFaults(p, 60, { size: '320x180', fps: 30,
    seconds: 2, minimum: 2 }), []);
  const bad = askedFaults(p, 59, { size: '1920x1080', fps: 60,
    seconds: 2, minimum: 3 });
  assert.equal(bad.length, 4);
});

test('web faults name an audio start away from the picture', () => {
  const p = { fps: 30, video: { codec_name: 'h264', pix_fmt: 'yuv420p',
    field_order: 'progressive', color_range: 'tv', color_primaries:
    'bt709', color_space: 'bt709', color_transfer: 'bt709',
    sample_aspect_ratio: '1:1' }, audio: { codec_name: 'aac', channels: 2,
    sample_rate: '48000', codec_type: 'audio' } };
  assert.deepEqual(webFaults(p, 0.005), []);
  assert.match(webFaults(p, 0.1)[0], /Audio starts/);
});

test('runs are listed with their ends', () => {
  assert.deepEqual(runsOf([true, true, false, true]), [[0, 1], [3, 3]]);
});

const cli = (...a) => spawnSync('node', [CLI, ...a], { encoding: 'utf8' });

test('the command exits 0 for a clean file and 1 for faults', () => {
  assert.equal(cli(f('good.mp4'), '--web').status, 0);
  assert.equal(cli(f('bad.mp4'), '--web').status, 1);
  assert.equal(cli('--color-only', f('good.mp4')).status, 0);
});

test('the command refuses an existing --out and a missing file', () => {
  const out = f('r.json');
  assert.equal(cli(f('good.mp4'), '--out', out).status, 0);
  assert.equal(JSON.parse(fs.readFileSync(out, 'utf8')).frames, 60);
  assert.equal(cli(f('good.mp4'), '--out', out).status, 2);
  assert.equal(cli().status, 2);
  assert.equal(cli(f('missing.mp4')).status, 2);
});
