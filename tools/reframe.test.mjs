// The reframe, beats and hand-off steps of a reel's order (blender-
// ecosystem plan, items 2 to 4). The cases run under tsx on a test clip
// made by ffmpeg with a subject whose path is known. A test here fails
// when an order cannot reach one of the three, or when a bad option is
// no longer refused in words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { missingNeeds, needText } from './lib/py-need.mjs';

const root = new URL('..', import.meta.url).pathname;
// the tracker's python (REFRAME_PYTHON) needs OpenCV; the render the
// fonts: a machine without them is told so, not left to fail later
const miss = missingNeeds(process.env.REFRAME_PYTHON ?? 'python3',
  ['opencv'], { fonts: true });
const r = miss.length ? { status: 1, stderr: needText(miss) }
  : spawnSync(process.execPath, ['--import', 'tsx',
    'tools/lib/reframe-cases.mjs'], { cwd: root, encoding: 'utf8',
    timeout: 900_000, maxBuffer: 1 << 26 });
const parsed = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;
// every case below reads the run; a run that did not happen says why
const run = () => assert.ok(parsed, miss.length ? needText(miss)
  : `the cases did not run: ${r.stderr}`) ?? parsed;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('one master becomes 9:16, 4:5 and 1:1 with the subject inside', () => {
  assert.equal(run().error, undefined);
  assert.deepEqual(run().crops.map((c) => [c.ratio, c.size.w, c.size.h]),
    [['9:16', 606, 1080], ['4:5', 864, 1080], ['1:1', 1080, 1080]]);
  for (const c of run().crops) {
    assert.equal(c.inside, true, `${c.ratio}: subject left the crop`);
    assert.equal(c.files, true);
    assert.ok(c.room >= 40, `${c.ratio}: room ${c.room}`);
    assert.ok(c.step <= 12, `${c.ratio}: a jump of ${c.step} pixels`);
  }
});
test('a subject too big for every crop is refused in words', () => {
  assert.match(run().refusals.everyCrop, /leaves every safe crop/);
  assert.match(run().refusals.everyCrop, /does not stay inside a 9:16 crop/);
});
test('a ratio the subject cannot fill is left out, the others made', () => {
  assert.deepEqual(run().refusals.oneCrop.map((x) => x.ratio), ['9:16']);
  assert.match(run().refusals.oneCrop[0].reasons[0], /9:16 crop of 606/);
  assert.deepEqual(run().refusals.made, ['4:5', '1:1']);
});
test('bad reframe options and a lost subject are refused', () => {
  const [a, b, c, d] = run().refusals.spec;
  assert.match(a[0], /reframe\.subject is "auto" or a box/);
  assert.match(b[0], /reframe\.ratios is some of 9:16, 4:5, 1:1/);
  assert.match(c[0], /no key "x"/);
  assert.deepEqual(d, []);
  assert.match(run().refusals.lost.join(' '), /lost for 0\.7 seconds/);
  assert.match(run().refusals.gone[0], /leaves the frame/);
});
test('the beats of the bed are found and cuts snap to them', () => {
  assert.equal(run().beats.bpm, 120);
  assert.equal(run().beats.conf, true);
  assert.deepEqual(run().beats.snapped, [{ asked: 1.03, at: 1, shift: -0.03 },
    { asked: 3.9, at: 4, shift: 0.1 }]);
  assert.match(run().beats.unsnapped[0].reason, /0\.2s away/);
  assert.deepEqual(run().beats.offered, [2, 4]);
  assert.equal(run().beats.file, true);
});
test('music with no clear beat is refused, never guessed', () => {
  assert.match(run().noBeat, /no clear beat/);
  assert.deepEqual(run().snap.snapped, [{ asked: 0.52, at: 0.5,
    shift: -0.02 }]);
});
test('the order refuses bad options in words and takes good ones', () => {
  assert.deepEqual(run().order.good, []);
  assert.match(run().order.badRatio[0], /reframe\.ratios/);
  assert.match(run().order.badBed[0], /beats\.bed is one of pulse-120/);
  assert.match(run().order.badHandoff[0], /handoff is true/);
});
test('the order renders and keeps the three steps', () => {
  assert.equal(run().rendered.ok, true, run().rendered.message);
  assert.deepEqual(run().rendered.errors, []);
  assert.deepEqual(run().rendered.keys, ['reframe', 'beats', 'handoff']);
  for (const f of ['g-4x5.mp4', 'g-1x1.mp4', 'g-4x5-grab.png',
    'g-beats.json', 'g-master.otio', 'g-4x5.otio', 'g-1x1.otio']) {
    assert.ok(run().rendered.files.includes(f), `no ${f}`);
  }
});
test('the hand-off is OpenTimelineIO with markers and a bed', () => {
  assert.equal(run().otio.schema, 'Timeline.1');
  assert.deepEqual(run().otio.tracks, ['Video', 'Audio']);
  assert.ok(run().otio.markers >= 4, `markers ${run().otio.markers}`);
  assert.equal(run().otio.clips, 2);
  assert.equal(run().otio.back, 2);
  assert.deepEqual(run().otio.crops, ['4:5', '1:1']);
  assert.deepEqual(run().otio.perCrop.sort(), ['g-1x1.otio', 'g-4x5.otio']);
});
test('the clips are written so the real OTIO library opens them', (t) => {
  assert.deepEqual(run().clipSchemas.length, 1);
  assert.match(run().clipSchemas[0], /Clip\.1/);
  if (run().realOtio === null) return t.skip('opentimelineio not installed');
  assert.equal(run().realOtio, '2 1 9');
});
