import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { shotFilter, shots, soundTimes } from './visit-shots.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shots-'));
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
const film = (name, src) => {
  const f = path.join(dir, name);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', src,
    '-f', 'lavfi', '-i', 'sine=f=440:d=6', '-t', '6', '-pix_fmt',
    'yuv420p', f]);
  return f;
};

test('never fewer than ten pictures a second where things move', () => {
  assert.throws(() => shotFilter({ rate: 4 }), /10 to 60/);
  assert.match(shotFilter(), /^fps=10,/);
  assert.throws(() => shotFilter({ crop: '1;2' }), /w:h:x:y/);
});
test('a moving film gives every tenth of a second', () => {
  const r = shots(film('move.mp4', 'testsrc2=s=640x360:r=60:d=6'));
  assert.equal(r.sheets, 3);
  assert.equal(r.sound, true);
  assert.ok(fs.statSync(path.join(r.dir, 'sound.png')).size > 1000);
});
test('a still film gives one a second, not none', () => {
  const r = shots(film('still.mp4', 'color=gray:s=640x360:r=60:d=6'));
  assert.equal(r.sheets, 1);
});
test('sound is timed on the recording, not on the cut', () => {
  const log = 'silence_start: 0\nx silence_end: 1.5 | silence_duration: 1';
  assert.deepEqual(soundTimes(log, 10),
    ['10.00 s: silence starts', '11.50 s: sound starts']);
});
test('a hover is cut thirty pictures a second, close up', () => {
  const f = film('hover.mp4', 'testsrc2=s=640x360:r=60:d=6');
  const r = shots(f, { from: 2, to: 4, rate: 30, crop: '320:180:0:0',
    out: path.join(dir, 'close') });
  assert.equal(r.seconds, 2);
  assert.equal(r.sheets, 3);
});

test('no sheet passes 2000 px a side, desktop or phone, and tiles stay '
  + 'readable', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shots-size-'));
  for (const [size, least] of [['1440x900', 480], ['390x844', 390],
    ['844x390', 480]]) {
    const file = path.join(dir, `${size}.mp4`);
    execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i',
      `testsrc=size=${size}:rate=10:duration=3`, '-pix_fmt', 'yuv420p',
      file]);
    const got = shots(file, { out: path.join(dir, size) });
    const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-show_entries',
      'stream=width,height', '-of', 'csv=p=0', path.join(got.dir,
        'sheet-001.jpg')], { encoding: 'utf8' }).trim().split(',')
      .map(Number);
    assert.ok(w <= 2000 && h <= 2000, `${size}: ${w}x${h}`);
    assert.ok(w / 4 >= least, `${size}: tiles ${w / 4} px wide`);
  }
});
