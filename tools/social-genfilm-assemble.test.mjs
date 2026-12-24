// The assembly of the generated film (parity T23, asteria dub-relip):
// cuts on the beat of the music bed, captions burned in, and the dub's
// mouth re-timing reached from the order. The logic runs with fake
// doors; the real tools (ffmpeg, the beat grid, faster-whisper, pysubs2)
// run under tsx in tools/lib/social-genfilm-assemble-cases.mjs on real
// clips, with the paid calls stood in (a recorded Muse re-timing call).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { filmRefusal, DUB_MIN } from './lib/social-genfilm-plan.mjs';
import { assemblyFaults, planCuts, BEAT }
  from './lib/social-genfilm-assemble.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';

const root = new URL('..', import.meta.url).pathname;
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gfa-'));
const SILENT = { shots: [{ scene: 'a tray', seconds: 3 },
  { scene: 'loaves', seconds: 3 }, { scene: 'a door', seconds: 3 }],
score: { prompt: 'Calm pulse' }, beat: true };
const BEATS = Array.from({ length: 40 }, (_x, i) => i * 0.625);

function doors(log, over = {}) {
  const w = (name, f) => async (...a) => { log.push({ name, arg: a[0],
    args: a }); return f ? f(...a) : undefined; };
  return { ...fakePorts(log),
    music: w('music', async () => ({ bytes: Buffer.from('bed'),
      costUsd: 0.0025 })),
    beats: w('beats', async () => ({ grid: { beats: BEATS, bpm: 96,
      confidence: 18 } })),
    fitShot: w('fitShot', async (_f, out) => fs.writeFileSync(out, 'fit')),
    cutTimes: w('cutTimes', async () => []),
    mix: w('mix'), loudness: w('loudness', async () => ({
      integratedLufs: -14, truePeakDb: -3 })),
    captions: w('captions', async () => ({ engine: 'fake', words: 7,
      captions: 2, files: [] })),
    ...over };
}

test('beat and captions are asked as true; beat needs a score, captions '
  + 'a spoken shot', () => {
  assert.deepEqual(filmRefusal(SILENT), []);
  assert.match(assemblyFaults({ ...SILENT, score: undefined }).join(),
    /beat needs `score`/);
  assert.match(assemblyFaults({ ...SILENT, beat: 'yes' }).join(),
    /beat is true/);
  assert.match(filmRefusal({ ...SILENT, captions: true }).join(),
    /captions need a spoken shot/);
  assert.deepEqual(filmRefusal({ ...SPOKEN, captions: true }), []);
  assert.match(assemblyFaults({ ...SPOKEN, captions: 1 }).join(),
    /captions is true/);
});

test('a cut moves to a beat only by trimming, never by holding a frame; '
  + 'the last shot is no cut', () => {
  const r = planCuts({ shots: [{ id: 'a', seconds: 4 },
    { id: 'b', seconds: 4 }, { id: 'c', seconds: 3 }], beats: BEATS,
  within: 0.3125 });
  assert.equal(r[0].on, 'beat');
  assert.ok(Math.abs(r[0].to - 3.75) < 0.02 && r[0].action === 'trim');
  assert.ok(r[0].seconds < 4 && r[1].seconds <= 4 + 1e-9);
  assert.ok(r.every((x) => x.action !== 'hold' && x.moved <= 0));
  assert.equal(r[2].on, 'end');
  assert.equal(r[2].action, 'none');
});

test('a spoken shot is never trimmed and no shot is cut under the '
  + 'least', () => {
  const r = planCuts({ shots: [{ id: 'a', seconds: 4, spoken: true },
    { id: 'b', seconds: 4 }], beats: [3.75, 4.375], within: 0.5 });
  assert.equal(r[0].to, 4);
  assert.equal(r[0].action, 'none');
  const short = planCuts({ shots: [{ id: 'a', seconds: 1.6 },
    { id: 'b', seconds: 2 }], beats: [1.0, 3.6], within: 0.7 });
  assert.ok(short[0].seconds >= BEAT.minShot);
});

test('the bed is made before the join and the join takes the fitted '
  + 'shots', async () => {
  const log = []; const dir = tmp();
  const x = await makeGenFilm({ w: { film: SILENT }, plate: Buffer.from(
    'p'), id: 'p1', dir, d: doors(log) });
  const n = log.map((l) => l.name);
  assert.equal(x.error, undefined);
  assert.ok(n.indexOf('music') < n.indexOf('join'));
  assert.ok(n.indexOf('mix') > n.indexOf('join'));
  assert.equal(n.filter((k) => k === 'music').length, 1);
  const join = log.find((l) => l.name === 'join').files;
  assert.ok(join.some((f) => /-beat\.mp4$/.test(f)));
  const b = x.finish.beat;
  assert.equal(b.cuts.length, 2);
  assert.ok(b.cuts.every((c) => c.missMs <= BEAT.limitMs));
  assert.equal(b.pass, true);
  assert.equal(x.finish.score.verdict, 'laid');
  assert.ok(!fs.existsSync(path.join(dir, 'p1-bed.mp3')));
  assert.ok(x.spendUsd > 0.0025);
});

test('without beat the bed is made after the join, as before', async () => {
  const log = []; const film = { ...SILENT, beat: undefined };
  await makeGenFilm({ w: { film }, plate: Buffer.from('p'), id: 'p1',
    dir: tmp(), d: doors(log) });
  const n = log.map((l) => l.name);
  assert.ok(n.indexOf('music') > n.indexOf('join'));
  // no beat is read; each shot is still trimmed of its handle
  assert.ok(!n.includes('beats'));
  assert.equal(n.filter((k) => k === 'fitShot').length, 3);
});

test('a bed with no clear beat is still laid; the cuts are left and '
  + 'the record says so', async () => {
  const log = [];
  const d = doors(log, { beats: async () => ({ error: 'no clear beat' }) });
  const x = await makeGenFilm({ w: { film: SILENT }, plate: Buffer.from(
    'p'), id: 'p1', dir: tmp(), d });
  assert.equal(x.finish.score.verdict, 'laid');
  assert.equal(x.finish.beat.verdict, 'not run');
  assert.match(x.finish.beat.reason, /no clear beat/);
  // only the handles come off: no shot is moved to a beat
  const join = log.find((l) => l.name === 'join').files;
  assert.equal(join.length, 3);
  assert.ok(join.every((f) => /-cut\.mp4$/.test(f)));
});

test('captions are burned after the loudness, from the spoken shot, at '
  + 'its place on the film\'s clock, in the dub language', async () => {
  const log = [];
  const film = { ...SPOKEN, shots: [{ scene: 'A tray', seconds: 3 },
    { ...SPOKEN.shots[0], seconds: 4 }], captions: true };
  const x = await makeGenFilm({ w: { film }, plate: Buffer.from('p'),
    id: 'p2', dir: tmp(), d: doors(log) });
  const n = log.map((l) => l.name);
  assert.ok(n.indexOf('captions') > n.indexOf('loudness'));
  const a = log.find((l) => l.name === 'captions').arg;
  assert.equal(a.start, 3);
  assert.equal(a.lang, 'en');
  assert.match(a.source, /p2-s2\.mp4$/);
  assert.equal(x.finish.captions.verdict, 'burned');
  assert.equal(x.finish.captions.plain, 'p2-plain.mp4');
});

test('a caption door that fails leaves the film as joined and says '
  + 'so; a host without one says so', async () => {
  const film = { ...SPOKEN, captions: true };
  const bad = await makeGenFilm({ w: { film }, plate: Buffer.from('p'),
    id: 'p2', dir: tmp(), d: doors([], { captions: async () => {
      throw new Error('no speech was heard'); } }) });
  assert.equal(bad.error, undefined);
  assert.equal(bad.finish.captions.verdict, 'not run');
  assert.match(bad.finish.captions.reason, /no speech/);
  const none = await makeGenFilm({ w: { film }, plate: Buffer.from('p'),
    id: 'p2', dir: tmp(), d: doors([], { captions: undefined }) });
  assert.match(none.finish.captions.reason, /no caption door/);
});

test('a dubbed spoken shot is made at least as long as the re-timing '
  + 'model takes, and the re-timed shot is the one joined', async () => {
  const log = [];
  const film = { ...SPOKEN, dub: 'ar', shots: [
    { ...SPOKEN.shots[0], seconds: 2 }, SPOKEN.shots[1]] };
  const x = await makeGenFilm({ w: { film }, plate: Buffer.from('p'),
    id: 'p4', dir: tmp(), d: fakePorts(log, { voiceSeconds: 1 }) });
  assert.equal(x.error, undefined);
  const dub = log.find((l) => l.name === 'dubRelip').arg;
  assert.ok(dub.seconds >= DUB_MIN, `${dub.seconds}`);
  assert.equal(x.dub.retimed, true);
  const join = log.find((l) => l.name === 'join').files;
  assert.match(join[0], /-ar\.mp4$/);
});

const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/social-genfilm-assemble-cases.mjs'], { cwd: root,
  encoding: 'utf8', maxBuffer: 1 << 26, timeout: 600_000 });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

// skipped only where the caption libraries are not installed: a broken
// caption step must fail, never pass by being skipped
const noLibs = spawnSync('python3', ['-c', 'import faster_whisper, pysubs2'])
  .status !== 0;

test('the real cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('real tools: cuts of a real film sit on the beats of a real bed',
  () => {
    const b = got.beat;
    assert.equal(got.error, undefined);
    assert.ok(b.cuts.length >= 3);
    assert.ok(b.cuts.some((c) => c.action !== 'none'), 'nothing moved');
    // the cut after the spoken shot may only move later, into the
    // handle filmed in silence: no word is lost, no frame is held
    assert.ok(b.cuts[0].moved >= 0, `moved ${b.cuts[0].moved}`);
    assert.ok(b.share >= BEAT.need && b.pass, `share ${b.share}`);
    assert.ok(b.foundInFilm >= 2, 'the cuts are found in the film');
    assert.equal(got.probe.width, 1080);
    assert.ok(Math.abs(got.lengthMs / 1000 - got.expectS) < 0.2);
  });
test('real tools: the words of the spoken shot are burned in with the '
  + 'film\'s own sound kept', { skip: noLibs
    && 'faster-whisper or pysubs2 is not installed' }, () => {
  const c = got.captions;
  assert.equal(c.verdict, 'burned');
  assert.ok(c.words >= 8 && c.captions >= 1);
  assert.equal(got.burned.audio, 'aac');
  assert.ok(got.burned.diff > 0, 'the captioned film differs from plain');
  assert.ok(got.loud.after.lufs > -16 && got.loud.after.lufs < -12);
});
test('the dub is re-timed through the recorded call and joined',
  () => {
    assert.equal(got.dub.retimed, true);
    assert.ok(got.dub.seconds >= DUB_MIN);
    assert.ok(got.dub.joined);
  });
test('the shortest dubbed shot is the model\'s own least, and a '
  + 'shorter film is refused before the dub is bought', () => {
  assert.equal(got.relipMin, DUB_MIN);
  assert.match(got.shortRefused, /under the 4 seconds/);
});

// A cut must land on the beat: every shot is ordered with a handle, so
// the edit has frames to cut later as well as earlier.
test('a cut may move later, but only into the handle', () => {
  const two = (handle, spoken) => planCuts({ shots: [{ id: 'a',
    seconds: 4, handle, spoken }, { id: 'b', seconds: 4 }],
  beats: [4.375], within: 0.5 })[0];
  assert.equal(two(1).on, 'beat');
  assert.ok(two(1).moved > 0 && two(1).action === 'trim');
  assert.equal(two(1, true).on, 'beat');
  assert.equal(two(0).on, 'none');
});

test('every shot is ordered a second long and trimmed back, with or '
  + 'without a beat', async () => {
  for (const beat of [true, undefined]) {
    const log = []; const dir = tmp();
    const x = await makeGenFilm({ w: { film: { ...SILENT, beat } },
      plate: Buffer.from('p'), id: 'p1', dir, d: doors(log) });
    assert.equal(x.error, undefined);
    assert.deepEqual(log.filter((l) => l.name === 'shot')
      .map((l) => l.arg.seconds), [4, 4, 4]);
    assert.deepEqual(x.shots.map((s) => [s.seconds, s.ordered]),
      [[3, 4], [3, 4], [3, 4]]);
    assert.equal(log.filter((l) => l.name === 'fitShot').length, 3);
  }
});
