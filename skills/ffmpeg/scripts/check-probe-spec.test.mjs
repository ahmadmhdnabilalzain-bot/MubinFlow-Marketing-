import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { checkProbe, format, rate } from './check-probe-spec.mjs';

const spec = JSON.parse(
  fs.readFileSync(new URL('./specs/social-9x16.json', import.meta.url)));

const good = {
  streams: [
    { codec_type: 'video', codec_name: 'h264', pix_fmt: 'yuv420p',
      width: 1080, height: 1920, avg_frame_rate: '30/1',
      color_space: 'bt709' },
    { codec_type: 'audio', codec_name: 'aac', sample_rate: '48000',
      channels: 2 },
  ],
  format: { format_name: 'mov,mp4,m4a,3gp,3g2,mj2', duration: '12.0' },
};

test('a file that meets the spec passes', () => {
  assert.deepEqual(checkProbe(good, spec), []);
  assert.equal(format([]), 'PASS');
});

test('each failing field is printed with got and want', () => {
  const bad = structuredClone(good);
  bad.streams[0].width = 1920;
  bad.streams[0].height = 1080;
  bad.streams[0].pix_fmt = 'yuv444p';
  bad.streams[1].sample_rate = '44100';
  const out = format(checkProbe(bad, spec));
  assert.match(out, /FAIL video.width: got 1920, want 1080/);
  assert.match(out, /FAIL video.pix_fmt: got "yuv444p"/);
  assert.match(out, /FAIL audio.sample_rate: got 44100, want 48000/);
  assert.equal(out.split('\n').length, 4);
});

test('edge: a missing audio stream and a 0/0 rate are failures', () => {
  const bad = structuredClone(good);
  bad.streams.pop();
  bad.streams[0].avg_frame_rate = '0/0';
  const fails = checkProbe(bad, spec);
  assert.ok(fails.some((f) => f.field === 'audio' && f.got === 'missing'));
  assert.ok(fails.some((f) => f.field === 'video.fps'));
  assert.ok(Number.isNaN(rate('0/0')));
  assert.equal(rate('30000/1001').toFixed(3), '29.970');
});

test('edge: an attached cover picture is not the film', () => {
  const withCover = structuredClone(good);
  withCover.streams.unshift({ codec_type: 'video', codec_name: 'mjpeg',
    width: 500, height: 500, avg_frame_rate: '0/0',
    disposition: { attached_pic: 1 } });
  assert.deepEqual(checkProbe(withCover, spec), []);
});
