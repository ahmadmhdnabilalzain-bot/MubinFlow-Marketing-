// The owner's film rules that code can see (LEDGER 5ax): each is refused
// with a plain reason. No paid call, no file beyond a temp folder.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { filmRefusal, planShots, shotPrompt }
  from './lib/social-genfilm-plan.mjs';
import { preparedRefusal } from './lib/social-genfilm-prepared.mjs';
import { saidOf, sizeOf } from './lib/social-genfilm-rules.mjs';
import { joinShots } from './lib/social-genfilm-ports.mjs';
import { assemblePorts } from './lib/social-genfilm-assemble-ports.mjs';
import { SPOKEN } from './lib/genfilm-fakes.mjs';
import { header, wholeList } from './lib/genfilm-prepared-kit.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rules-'));
const FILM = { ...SPOKEN, shots: SPOKEN.shots.map((s) => ({ ...s,
  seconds: 4 })) };

/** The faults of a whole list after `change(list, dir)`. */
function faults(change = () => {}, film = FILM) {
  const dir = tmp();
  const list = { ...wholeList(dir), testTake: [{ files: [{ model: 'x',
    file: 'test.mp4' }], pass: true, judged: 'ok' }] };
  change(list, dir);
  return preparedRefusal(film, { dir, list, plan: planShots(film).shots })
    .join('; ');
}
const first = (patch) => (list) => Object.assign(list.shotList[0], patch);
const filmOf = (i, patch) => ({ ...FILM, shots: FILM.shots.map((s, k) =>
  k === i ? { ...s, ...patch } : s) });

test('a whole list has no rule fault', () => assert.equal(faults(), ''));

const CASES = [
  ['the shape follows the platform', (l) => { l.aspect = '21:9'; },
    /shape is 9:16/],
  ['every reference has that shape', (l, d) => fs.writeFileSync(
    path.join(d, 'place.png'), header(160, 90)), /place\.png is not a 9:16/],
  ['every reference is named with its job', first({ refs: [{ name:
    'speaker' }] }), /no name or no job/],
  ['a tagged shot lists its references', first({ refs: [] }),
    /name each reference and its job/],
  ['sound is stated', first({ sound: { music: 'none' } }),
    /states music and speech/],
  ['a spoken shot has speech', first({ sound: { music: 'none',
    speech: 'none' } }), /its speech is not "none"/],
  ['the lens is stated', first({ lens: '' }), /states no lens/],
  ['people are placed in the frame', first({ person: true }),
    /where in the frame/],
  ['a cut carries shot numbers', first({ action: 'she turns, cut to tray' }),
    /shot numbers/],
  ['a fast or travelling shot needs Blender', first({ camera:
    'tracking shot', blender: { none: 'x' } }), /needs a Blender version/],
  ['a fight needs Blender', first({ action: 'two men fight' }),
    /needs a Blender version/],
  ['no words are asked of the model', first({ action:
    'a shop sign saying Fresh bread' }), /words on screen/],
  ['a still shot says why it has none', first({ blender: undefined }),
    /blender is/],
  ['a Blender file must be on file', first({ blender: { file: 'b.mp4' } }),
    /b\.mp4 is not on file/],
  ['a beat sheet says its pace', (l) => { l.beatSheet = { kind: 'social' }; },
    /pace/],
  ['a trailer names acts', (l) => { l.beatSheet = { kind: 'trailer' }; },
    /names its acts/],
  ['every shot is in an act', (l) => { l.beatSheet = { kind: 'launch',
    acts: [{ act: 1, secondsAShot: 3, shots: ['s1'] }] }; }, /s2 is in no act/],
];
for (const [name, change, want] of CASES) {
  test(name, () => assert.match(faults(change), want));
}

test('a shot under 3 s is made longer', () => assert.match(faults(
  () => {}, filmOf(1, { seconds: 2 })), /make it 3 s or more/));

test('speech runs at 2.5 words a second at most', () => assert.match(
  faults(() => {}, filmOf(0, { line: 'a b c d e f g h i j k l' })),
  /3\.0 words a second/));

test('the spoken line is written once', () => assert.match(faults(first({
  action: `she says ${FILM.shots[0].line}` })), /write it once/));

test('the rules the film ask already refused still do', () => {
  const shot = (p) => filmRefusal({ shots: [{ scene: 'A tray', seconds: 4,
    ...p }] }).join();
  assert.match(shot({ seconds: 9 }), /seconds are 2 to 8/);
  assert.ok(filmRefusal({ place: 'the counter', shots: [{ scene: 'a',
    seconds: 4, with: ['place'], endsOn: 'plate' }] }).length);
});

test('the request states sound, lens and camera', () => {
  const said = saidOf({ lens: '35 mm', camera: 'still', sound: {
    music: 'none', speech: 'none' } });
  const p = shotPrompt({ scene: 'A tray', said }, '');
  for (const w of ['Lens: 35 mm.', 'Camera: still.', 'No music.',
    'No speech.']) assert.ok(p.includes(w), w);
});

test('a JPEG and a PNG header give their size', () => {
  assert.deepEqual(sizeOf(header(90, 160)), { w: 90, h: 160 });
  const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0, 17, 8, 0, 160, 0, 90,
    3, 0, 0, 0]);
  assert.deepEqual(sizeOf(jpg), { h: 160, w: 90 });
});

const ffmpeg = spawnSync('ffmpeg', ['-version']).status === 0;
test('the join is 24 frames a second', { skip: !ffmpeg }, () => {
  const dir = tmp();
  const clip = path.join(dir, 'a.mp4');
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
    'testsrc=size=180x320:rate=30:duration=1', '-f', 'lavfi', '-i',
    'anullsrc', '-shortest', clip]);
  const out = path.join(dir, 'o.mp4');
  joinShots([clip], out);
  const rate = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0',
    '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', out],
  { encoding: 'utf8' }).stdout.trim();
  assert.equal(rate, '24/1');
});

test('no generated music reaches a client piece', () => {
  assert.match(faults(first({ sound: { music: 'soft oud', speech:
    'none' } })), /no generated music/);
  for (const f of [{ beat: true }, { score: { prompt: 'calm' } }]) {
    assert.match(faults(undefined, { ...FILM, ...f }), /no generated music/);
  }
});

test('no generated person in Emirati dress or dialect', () => {
  for (const w of ['a man in a white kandura', 'she adjusts her shayla',
    'an Emirati man', 'speaks in Emirati dialect']) {
    assert.match(faults(first({ action: w })), /Emirati/, w);
  }
  assert.match(faults((l) => { l.clothes = [{ who: 'owner',
    wear: 'ghutra and agal' }]; }), /Emirati/);
});

test('the sound is timed at the film\'s own rate', async () => {
  const s = await import('./lib/social-genfilm-sound.mjs');
  assert.equal(s.FPS, 24);
  for (const bpm of s.TEMPI) assert.equal((s.FPS * 60) % bpm, 0, `${bpm}`);
});

test('the picture path offers no Emirati national dress', async () => {
  const { DRESS, characterOf } = await import('./lib/social-people.mjs');
  const { guidesFor } = await import('./lib/social-guides.mjs');
  for (const d of ['abaya', 'kandura']) {
    assert.ok(!(d in DRESS), d);
    assert.equal(characterOf({ business: 'b', order: 'o', dress: d }).ok,
      false);
  }
  assert.doesNotMatch(guidesFor(['a post (kind post)'],
    { facts: 1, languages: ['en'] }),
    /abaya|kandura/);
});

const clipAt = (dir, rate, secs) => {
  const file = path.join(dir, `c${rate}.mp4`);
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
    `testsrc=size=180x320:rate=${rate}:duration=${secs}`, '-f', 'lavfi',
    '-i', 'anullsrc', '-shortest', '-pix_fmt', 'yuv420p', file]);
  return file;
};

test('the join refuses a shot under 24 fps: no frame is repeated', {
  skip: !ffmpeg }, () => {
  const dir = tmp();
  assert.throws(() => joinShots([clipAt(dir, 15, 1)],
    path.join(dir, 'o.mp4')), /15 frames a second.*never repeated/);
});

test('a shot shorter than asked is refused, its last frame never held', {
  skip: !ffmpeg }, async () => {
  const dir = tmp();
  const out = path.join(dir, 'fit.mp4');
  await assert.rejects(assemblePorts().fitShot(clipAt(dir, 24, 1), out, 2),
    /shorter than the 2 s asked.*never held/);
  assert.ok(!fs.existsSync(out));
});
