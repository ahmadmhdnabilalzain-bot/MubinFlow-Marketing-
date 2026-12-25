// Review of the film code: a shot that starts from the last one's frame
// starts as much later as the cut before it moved, or motion plays twice.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { beatCut, planCuts } from './lib/social-genfilm-assemble.mjs';
import { assemblePorts }
  from './lib/social-genfilm-assemble-ports.mjs';
import { FPS } from './lib/social-genfilm-rules.mjs';

const shot = (id, start, handle = 1) => ({ id, seconds: 4, handle, start });
const rows = (next, beats) => planCuts({ beats, shots: [
  shot('s1', 'plate'), shot('s2', next), shot('s3', 'last-frame')] });

test('a chained shot begins where the later cut has got to', () => {
  const [a, b, c] = rows('last-frame', [4.5]);
  assert.equal(a.to, 4.5);
  assert.equal(b.in, 0.5);
  assert.equal(c.in, 0.5); // carried: s2 ran half a second further on
});
test('the handles are never overdrawn along a chain', () => {
  const [, b, c] = rows('last-frame', [4.5, 9.25]);
  assert.equal(b.to, 8.5); // 9.25 s would need 1.25 s of a 1 s handle
  assert.equal(c.in, 0.5);
});
test('any other shot starts at its own beginning', () => {
  const [a, b] = rows('speaker', [4.5]);
  assert.equal(a.to, 4.5);
  assert.equal(b.in, 0);
});
test('with no handle to give back, the cut stays', () => {
  const two = planCuts({ beats: [4.5], shots: [shot('s1', 'plate'),
    shot('s2', 'last-frame', 0)] });
  assert.equal(two[0].to, 4);
});

/** Frames `from`.. of one steady motion: the grey level is the frame. */
function motion(file, from, seconds) {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
    `color=black:size=64x64:rate=${FPS}:duration=${seconds}`, '-vf',
    `format=yuv420p,geq=lum=20+mod((N+${from})*5\\,200):cb=128:cr=128`,
    '-qp', '0', file]);
}
const levels = (file) => {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file,
    '-pix_fmt', 'yuv420p', '-f', 'rawvideo', '-'],
  { maxBuffer: 64e6 });
  const size = 64 * 64 * 1.5;
  return Array.from({ length: raw.length / size }, (_x, i) => raw[i * size]);
};

test('real frames: the motion runs straight through the later cut',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cuts-'));
    const made = [shot('s1', 'plate'), shot('s2', 'last-frame')]
      .map((s, i) => ({ ...s, file: path.join(dir, `${s.id}.mp4`), i }));
    // s2 was generated from s1's frame at the planned 4 s cut
    for (const m of made) motion(m.file, m.i * 4 * FPS, 5);
    const got = await beatCut({ made, bed: { beats: [4.5], bpm: 120 },
      id: 'f', dir, d: assemblePorts() });
    const [a, b] = got.files.map(levels);
    assert.equal(got.rows[0].to, 4.5);
    // s2 keeps its planned 4 s: its handle gives the half second back
    assert.deepEqual([a.length, b.length], [4.5 * FPS, 4 * FPS]);
    // five grey levels a frame: the last step inside s1 is the measure
    const step = (a.at(-1) - a.at(-2));
    const across = b[0] - a.at(-1);
    console.log(`before ${a.slice(-3)}, after ${b.slice(0, 3)}`);
    assert.ok(step >= 4, `the frames are not told apart: ${step}`);
    assert.ok(Math.abs(across - step) <= 1, `step ${across}`);
  });
