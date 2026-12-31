import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { measurePair, runsOf, summarise, weakWindows, previewSize,
  paceReview, RATE, LAG, QUIET_MIN } from './lib/pace-review.mjs';

const CLI = fileURLToPath(new URL('./pace-review.mjs', import.meta.url));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pace-'));
const clip = path.join(dir, 'pace.mp4');
const busy = (d) => `testsrc2=s=640x360:r=30:d=${d}`;
const calm = (d) => `color=c=0x203040:s=640x360:r=30:d=${d},drawbox=x=20:`
  + "y=20:w=16:h=16:color=white:t=fill:enable='lt(mod(t,1),0.5)'";

before(() => {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
    busy(4), '-f', 'lavfi', '-i', calm(5), '-f', 'lavfi', '-i', busy(4),
    '-f', 'lavfi', '-i', calm(3), '-filter_complex',
    '[0][1][2][3]concat=n=4:v=1:a=0,format=yuv420p', '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p', clip], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});
after(() => fs.rmSync(dir, { recursive: true, force: true }));

const rgb = (n, v) => Buffer.alloc(n * 3, v);

test('identical pictures change nothing; opposite ones everything', () => {
  const a = rgb(16 * 16, 10);
  assert.deepEqual(measurePair(a, a, 16, 16),
    { area: 0, centre: 0, outside: 0 });
  const m = measurePair(a, rgb(16 * 16, 200), 16, 16);
  assert.equal(m.area, 1);
  assert.equal(m.centre, 1);
});

test('a change in the border only leaves the centre at zero', () => {
  const a = rgb(16 * 16, 10), b = Buffer.from(a);
  for (let x = 0; x < 16; x += 1) b.fill(250, x * 3, x * 3 + 3);
  const m = measurePair(a, b, 16, 16);
  assert.equal(m.centre, 0);
  assert.ok(m.area > 0 && m.outside > 0);
});

test('grain under the step is ignored', () => {
  const a = rgb(64, 100), b = rgb(64, 110);
  assert.equal(measurePair(a, b, 8, 8).area, 0);
});

test('runsOf keeps runs of the minimum length or more', () => {
  const f = [true, true, false, true, true, true, false, true];
  assert.deepEqual(runsOf(f, 3), [[3, 5]]);
  assert.deepEqual(runsOf(f, 2), [[0, 1], [3, 5]]);
});

test('preview size keeps the shape with even sides', () => {
  assert.deepEqual(previewSize(1920, 1080), { w: 192, h: 108 });
  const p = previewSize(1080, 1920);
  assert.equal(p.h, 192);
  assert.equal(p.w % 2, 0);
});

const rowsOf = (spec) => spec.flatMap(([n, area, centre]) =>
  Array.from({ length: n }, () => ({ area, centre, outside: area })))
  .map((r, i) => ({ ...r, t: Math.round((i + LAG) / RATE * 10) / 10 }));

test('a long quiet run is reported, the tail is left out', () => {
  const rows = rowsOf([[15, 0.3, 0.3], [30, 0.005, 0.01], [15, 0.3, 0.3],
    [20, 0.002, 0.0]]);
  const s = summarise(rows, rows.at(-1).t + 0.1);
  assert.equal(s.quietRuns.length, 1);
  assert.ok(s.quietRuns[0].end - s.quietRuns[0].start >= 2.9);
  assert.equal(s.tailLeftOut, 1.2);
});

test('one busier sample inside a quiet run does not split it', () => {
  const rows = rowsOf([[10, 0.005, 0.01], [1, 0.05, 0.02],
    [10, 0.005, 0.01], [10, 0.4, 0.4]]);
  const s = summarise(rows, rows.at(-1).t + 0.1, { tail: 0 });
  assert.equal(s.quietRuns.length, 1);
  assert.ok(s.quietRuns[0].end - s.quietRuns[0].start > 2);
});

test('a run shorter than the minimum is not reported', () => {
  const rows = rowsOf([[10, 0.4, 0.4], [QUIET_MIN - 1, 0, 0],
    [10, 0.4, 0.4]]);
  assert.equal(summarise(rows, 4, { tail: 0 }).quietRuns.length, 0);
});

test('weak windows do not overlap and the strongest is the busiest', () => {
  const rows = rowsOf([[20, 0.01, 0.01], [20, 0.5, 0.5], [20, 0.02, 0.02],
    [20, 0.01, 0.01]]);
  const w = weakWindows(rows, 13);
  const starts = w.weakest.map((p) => p.start);
  assert.equal(new Set(starts).size, starts.length);
  assert.ok(w.strongest.meanArea > 0.4);
});

test('bad settings and a film too short are refused', () => {
  const rows = rowsOf([[12, 0.1, 0.1]]);
  assert.throws(() => summarise(rows, 2, { tail: 5 }), /tail/);
  assert.throws(() => summarise(rows, 2, { windowS: 0.1 }), /window/);
  assert.throws(() => summarise(rows.slice(0, 1), 2, { tail: 0 }),
    /too little/);
});

test('a rendered clip: the calm middle is found, not the busy parts',
  async () => {
    const r = await paceReview(clip);
    assert.ok(Math.abs(r.seconds - 16) < 0.2);
    assert.ok(r.quietRuns.length >= 1);
    const q = r.quietRuns[0];
    assert.ok(q.start >= 3.8 && q.start <= 4.6, `start ${q.start}`);
    assert.ok(q.end >= 8.6 && q.end <= 9.2, `end ${q.end}`);
    assert.ok(r.strongest.start < 4 || r.strongest.start > 8.5);
    assert.ok(r.samples.length >= 150);
  });

const cli = (...a) => spawnSync('node', [CLI, ...a], { encoding: 'utf8' });

test('the command prints the quiet passage and exits 0 by default', () => {
  const r = cli(clip);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /quiet\s+\d/);
  assert.match(r.stdout, /not a verdict/);
});

test('--max-quiet turns a long quiet run into exit 1', () => {
  assert.equal(cli(clip, '--max-quiet', '3').status, 1);
  assert.equal(cli(clip, '--max-quiet', '8').status, 0);
});

test('--out writes a new file and refuses an existing one', () => {
  const out = path.join(dir, 'pace.json');
  assert.equal(cli(clip, '--out', out).status, 0);
  assert.equal(JSON.parse(fs.readFileSync(out, 'utf8'))[0].file, clip);
  assert.equal(cli(clip, '--out', out).status, 2);
});

test('no file given prints the usage and exits 2', () => {
  const r = cli();
  assert.equal(r.status, 2);
  assert.match(r.stderr, /usage/);
});

test('a film that always moves has no quiet run', async () => {
  const busyOnly = path.join(dir, 'busy.mp4');
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
    busy(6), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', busyOnly],
  { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const rep = await paceReview(busyOnly, { tail: 0 });
  assert.deepEqual(rep.quietRuns, []);
  assert.ok(rep.medianArea > 0.1);
});
