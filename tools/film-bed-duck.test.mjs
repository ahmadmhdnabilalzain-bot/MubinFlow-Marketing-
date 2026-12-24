// The bed sits 15 dB under while someone speaks and 6 dB under when no
// one does, with 250 ms ramps; a true-peak limit; speech never lifted.
import './lib/ts-load.mjs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mixBed, speechSpans } from './lib/bed-duck.mjs';
import { tmpdir } from './lib/genfilm-proof-doors.mjs';

const ff = (args) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args],
    { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return r.stderr;
};
const rms = (file, at, secs, only) => Number(ff(['-ss', String(at), '-t',
  String(secs), '-i', file, '-vn', '-af', `${only}astats=metadata=0`,
  '-f', 'null', '-']).match(/RMS level dB: (-?[\d.]+)/g).at(-1)
  .split(': ')[1]);

/** A 6 s film that "speaks" (1 kHz) from 2 to 4 s, and a 5 kHz bed. */
function made() {
  const dir = tmpdir('duck-');
  const film = path.join(dir, 'film.mp4');
  const bed = path.join(dir, 'bed.wav');
  ff(['-y', '-f', 'lavfi', '-i', 'color=c=black:s=64x64:d=6', '-f', 'lavfi',
    '-i', 'aevalsrc=\'if(between(t,2,4),0.3,0)*sin(2*PI*1000*t)\':d=6',
    '-c:v', 'libx264', '-c:a', 'aac', '-shortest', film]);
  ff(['-y', '-f', 'lavfi', '-i', 'aevalsrc=\'0.1*sin(2*PI*5000*t)\':d=6',
    bed]);
  return { film, bed };
}

test('speech is found in the spoken shot\'s own sound', () => {
  const { film } = made();
  const [[from, to], ...rest] = speechSpans(film);
  assert.equal(rest.length, 0);
  assert.ok(Math.abs(from - 2) < 0.1 && Math.abs(to - 4) < 0.1,
    `${from} ${to}`);
});

test('the bed ducks 9 dB under speech and ramps in 250 ms', () => {
  const { film, bed } = made();
  const voice = 'lowpass=f=1500,lowpass=f=1500,';
  const speech = rms(film, 2.5, 1, voice);
  mixBed({ film, bed, seconds: 6, gainDb: -10, riseDb: 9,
    spans: [[2, 4]] });
  const bedOnly = 'highpass=f=3500,highpass=f=3500,';
  const gap = rms(film, 0.5, 1, bedOnly);
  const under = rms(film, 2.5, 1, bedOnly);
  assert.ok(Math.abs(gap - under - 9) < 0.7, `${gap} ${under}`);
  const ramp = rms(film, 1.8, 0.1, bedOnly);
  assert.ok(ramp < gap - 1 && ramp > under + 1, `${gap} ${under} ${ramp}`);
  assert.ok(Math.abs(rms(film, 1.65, 0.08, bedOnly) - gap) < 0.7);
  // the speech is where it was
  assert.ok(Math.abs(rms(film, 2.5, 1, voice) - speech) < 0.5);
});

test('a sound shorter than its picture is not speech to the end', () => {
  const file = path.join(tmpdir('duck-'), 'short.mp4');
  ff(['-y', '-f', 'lavfi', '-i', 'color=c=black:s=64x64:d=6', '-f', 'lavfi',
    '-i', 'aevalsrc=\'if(between(t,1,2),0.3,0)*sin(2*PI*1000*t)\':d=3',
    '-c:v', 'libx264', '-c:a', 'aac', file]);
  const spans = speechSpans(file);
  assert.equal(spans.length, 1);
  assert.ok(spans[0][1] < 2.2, JSON.stringify(spans));
});
