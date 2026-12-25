// Rule 5ai, with planted faults (each must fail) on test patterns.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { measureRate } from './lib/frame-measure.mjs';
import { classed, judge, limitsAge, rateFault }
  from './lib/frame-rate.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rate-'));
after(() => fs.rmSync(dir, { recursive: true, force: true }));
const X264 = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20',
  '-pix_fmt', 'yuv420p'];
const make = (name, input, ...extra) => {
  const out = path.join(dir, name);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
    input, ...extra, ...X264, out]);
  return out;
};
const src = (rate, secs = 3) =>
  `testsrc2=size=640x360:rate=${rate}:duration=${secs}`;

test('each class passes at its own rate', async () => {
  for (const [cls, rate] of [['animation', 30], ['animation', 60],
    ['cinematic', 24], ['film', 30], ['film', 24]]) {
    const v = await measureRate(cls, make(`${cls}${rate}.mp4`, src(rate)));
    assert.deepEqual(v.faults, [], `${cls} ${rate}`);
    assert.ok(v.movingSpans > 0, 'motion was judged');
  }
});

test('planted: animation at 24', async () => {
  const v = await measureRate('animation', make('a24.mp4', src(24)));
  assert.equal(v.ok, false);
});

test('planted: 24 padded to 30 by repeats', async () => {
  const file = make('pad.mp4', src(24), '-r', '30');
  for (const cls of ['animation', 'film']) {
    const v = await measureRate(cls, file);
    assert.equal(v.ok, false, cls);
    assert.match(v.faults.join(), /new frames a second from [\d.]+ s/);
  }
});

test('planted: 120 frames a second', async () => {
  const v = await measureRate('animation', make('f120.mp4', src(120)));
  assert.match(v.faults.join(), /at most 60/);
});

test('planted: a cinematic film at 30 or 23.976', async () => {
  for (const rate of ['30', '24000/1001']) {
    const v = await measureRate('cinematic',
      make(`c${rate.length}.mp4`, src(rate)));
    assert.equal(v.ok, false, rate);
  }
});

test('planted: a scene that drops to 20, variable rate', async () => {
  // 30 fps for 2 s, then 20 fps for 2 s, one file
  const out = make('drop.mp4', src(60, 4), '-vf',
    "select='if(lt(t\\,2)\\,not(mod(n\\,2))\\,not(mod(n\\,3)))'",
    '-fps_mode', 'vfr');
  const v = await measureRate('animation', out);
  assert.equal(v.ok, false);
  assert.match(v.faults.join(), /from [2-3](\.\d+)? s/);
});

test('a film that never moves is refused unless named a still',
  async () => {
    const file = make('still.mp4',
      'color=c=gray:size=320x180:rate=30:duration=3');
    for (const cls of ['animation', 'film']) {
      const v = await measureRate(cls, file);
      assert.match(v.faults.join(), /freeze from 0 s to 3 s/, cls);
    }
    // the plan names the whole of it a still
    const named = await measureRate('film', file, [{ from: 0, to: 3 }]);
    assert.deepEqual(named.faults, []);
    const part = await measureRate('film', file, [{ from: 0, to: 1 }]);
    assert.match(part.faults.join(), /freeze/);
  });

test('figures and dates', () => {
  assert.equal(rateFault('animation', 24).length > 0, true);
  assert.equal(rateFault('cinematic', 24), '');
  assert.equal(limitsAge('2027-01-22'), '');
  assert.match(limitsAge('2027-01-23'), /31 days/);
  assert.equal(judge('film', [], []).ok, false, 'nothing read is a fault');
});

const frozen = (name) => make(name, src(30, 3), '-vf',
  'loop=loop=20:size=1:start=45,setpts=N/(30*TB)', '-r', '30');

test('a half-second freeze is not a hold unless one is named', async () => {
  const file = frozen('freeze.mp4');
  const v = await measureRate('film', file);
  assert.match(v.faults.join(), /freeze from 1\.47 s to 2\.17 s/);
  const named = await measureRate('film', file, [{ from: 1.5, to: 2.2 }]);
  assert.deepEqual(named.faults, []);
});

test('a hold named elsewhere does not cover a freeze', async () => {
  const v = await measureRate('film', frozen('other.mp4'),
    [{ from: 0, to: 1 }]);
  assert.match(v.faults.join(), /freeze/);
});

test('planted: a 30 frame take written at 60', async () => {
  const file = make('twice.mp4', src(30), '-r', '60');
  for (const cls of ['animation', 'film']) {
    const v = await measureRate(cls, file);
    assert.match(v.faults.join(), /needs 60; repeated/, cls);
  }
});

test('movement under 4.5 changes a second is not measured', async () => {
  const v = await measureRate('film', make('slow.mp4', src(3), '-r', '30'));
  assert.equal(v.ok, false);
  assert.match(v.faults.join(), /not measured: .*under 4\.5 changes/);
  assert.equal(v.movingSpans, 0);
});

test('the post hands each film its own recorded holds', async () => {
  const seen = [];
  const card = { from: 4, to: 6, name: 'end card' };
  const ctx = classed({ o: { check: (i) => seen.push(i) } }, 'film',
    { 'c/media/a.mp4': [card] });
  ctx.o.check({ file: 'c/media/a.mp4' });
  ctx.o.check({ file: 'c/media/b.mp4' });
  assert.deepEqual(seen.map((i) => i.holds), [[card], undefined]);
});
