// A real social order reaches the generated film (LEDGER 4vy, soc-film):
// a reel that asks for `film` is vetted, its plate made, the film's
// doors called in order, the film record kept on the piece, the seat
// given the measures in words, the film delivered in the zip. Fails when
// the order cannot reach the technique. Fake doors; nothing is sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/social-genfilm-cases.mjs'], { cwd: root, encoding: 'utf8' });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('a reel that asks for film reaches the film flow', () => {
  const x = got.reach;
  assert.equal(x.ok, true, x.message);
  assert.deepEqual(x.calls, ['animatic', 'portrait', 'faces', 'speech',
    'seconds',
    'shot', 'lastFrame', 'shot', 'lastFrame', 'join', 'probe', 'sync',
    'face']);
  assert.deepEqual(x.film, { file: 'p1.mp4', route: 'generated',
    shots: 2, voice: 'en' });
  assert.deepEqual(x.files, ['p1.mp4', 'p1.png']);
  assert.deepEqual(x.ratio, ['9:16']);
});
test('the seat is given the film as words with the measures, and the '
  + 'zip carries the film', () => {
  assert.equal(got.reach.seatOk, true);
  assert.match(got.reach.seatText, /WRITTEN DESCRIPTION/);
  assert.match(got.reach.seatText, /mouth against sound: pass/);
  assert.match(got.reach.seatText, /face against the speaker picture: pass/);
  assert.equal(got.reach.delivered, true);
});
test('a film ask the plan refuses goes back to the writer before any '
  + 'call is made', () => {
  assert.equal(got.bad.ok, true);
  assert.equal(got.bad.repairs, 1);
  assert.match(got.bad.why, /needs `speaker`/);
  assert.equal(got.bad.film, 'generated');
});
test('film and motion together are refused', () => {
  assert.equal(got.both.ok, false);
  assert.match(got.both.message, /not both/);
  assert.equal(got.both.calls, 0);
});
test('a shot that cannot be made is recorded on the piece and the '
  + 'order goes on', () => {
  assert.equal(got.fail.ok, true);
  assert.match(got.fail.error, /fal refused the shot/);
});
test('the catalogue row the film is made with can do what the flow '
  + 'asks of it and holds its gated flags with a source and a proof',
() => {
  const c = got.catalogue;
  assert.equal(c.spoken, null);
  assert.equal(c.silent, null);
  assert.deepEqual(c.problems, []);
  assert.deepEqual(c.flags, [['multi-shot', true, true, true],
    ['motion-transfer', true, true, true]]);
  assert.equal(c.lip, false);
});
test('a reel that asks for retry: a shot that fails its measure is '
  + 'made again once by the ladder, both takes ride in the zip files and '
  + 'the seat is told', () => {
  const x = got.retry;
  assert.equal(x.ok, true);
  assert.equal(x.shots, 3);
  assert.deepEqual(x.takes, [[1, false], [2, true]]);
  assert.deepEqual(x.files, ['p1.mp4', 'p1-s1-take1.mp4',
    'p1-s1-take2.mp4', 'p1.png']);
  assert.match(x.seat, /Retakes: s1 made twice \(face\), take 2 kept/);
});
test('a reel that asks for a score: the order lays it, brings the shots '
  + 'together in colour and the seat is told', () => {
  const x = got.finish;
  assert.equal(x.ok, true, x.message);
  assert.equal(x.finish.score.verdict, 'laid');
  assert.equal(x.finish.grade[0].applied, true);
  assert.equal(x.finish.loudness.normalised, false);
  assert.match(x.seat, /Finish: s2 brought to the first shot/);
  assert.match(x.seat, /A music bed is laid/);
});
