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
    'shot', 'face', 'lastFrame', 'shot', 'lastFrame', 'join', 'probe', 'sync',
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
  + 'made again once by the ladder, the takes stay with us and the seat '
  + 'is told', () => {
  const x = got.retry;
  assert.equal(x.ok, true);
  assert.equal(x.shots, 3);
  assert.deepEqual(x.takes, [[1, false], [2, true]]);
  // ruled 24 December: no retake is handed to the client
  assert.deepEqual(x.files, ['p1.mp4', 'p1.png']);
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
test('f-grammar: the shots an order sends carry a camera move, a '
  + 'lens and the light, and the word lists are the media-gen ones', () => {
  const x = got.look;
  assert.equal(x.ok, true);
  assert.equal(x.prompts.length, 2);
  assert.match(x.prompts[0], /Camera: locked-off/);
  assert.match(x.prompts[0], /Lens: 50 mm/);
  assert.match(x.prompts[1], /Camera: slow push-in/);
  assert.match(x.prompts[1], /Light: soft window light/);
  assert.deepEqual(x.added, [['move', 'lens', 'light'],
    ['move', 'lens', 'light']]);
  assert.deepEqual(x.drift, { filler: [], booster: [], screen: [],
    label: [] });
  assert.ok(x.lint.includes('film-filler'), x.lint.join());
});
test('f-refs: an order\'s three-shot ask reaches the doors with its '
  + 'tagged pictures and its end frame', () => {
  const x = got.refs;
  assert.equal(x.ok, true);
  assert.deepEqual(x.record, [
    ['reference-to-video', 'speaker', ['speaker', 'place', 'guest'], null],
    ['reference-to-video', 'references', ['place', 'guest'], null],
    ['image-to-video', 'last-frame', [], 'speaker']]);
  assert.deepEqual(x.guest, { file: 'p1-guest.png' });
  assert.deepEqual(x.doors, [['reference-to-video', false, 3, false],
    ['reference-to-video', false, 2, false],
    ['image-to-video', true, 0, true]]);
});
test('f-refs: the real planner takes each shot, with its end frame, and '
  + 'refuses a count over the model\'s', () => {
  const o = got.refs.ops;
  assert.equal(o.three.endpoint, 'alibaba/happy-wan/reference-to-video');
  assert.deepEqual(o.three.uploads, ['reference_image_urls',
    'reference_image_urls', 'reference_image_urls',
    'reference_audio_urls']);
  assert.equal(o.ends.endpoint, 'alibaba/happy-wan/image-to-video');
  assert.deepEqual(o.ends.uploads, ['start_image_url', 'end_image_url']);
  assert.ok(o.ends.fields.includes('end_image_url'));
  assert.match(o.over.refused, /reference_image_urls takes at most 50/);
  assert.deepEqual(got.refs.drift, { max: true, anchors: true,
    text: true });
});
test('f-extend: an order\'s film that extends a shot reaches the door '
  + 'with the film before as its source, and joins what was returned',
() => {
  const x = got.ext;
  assert.equal(x.ok, true);
  assert.deepEqual(x.doors, [['image-to-video', false, true],
    ['extend-video', true, false]]);
  assert.deepEqual(x.shots, [['image-to-video', 'plate', null, null],
    ['extend-video', 'extend', true, true]]);
  assert.deepEqual(x.joined, ['p1-s2.mp4']);
  assert.deepEqual(x.extension.absorbed, ['s1']);
  assert.equal(x.extension.capSeconds, 60);
});
test('f-extend: the real planner takes extend-video with its source, '
  + 'bills the source seconds, refuses a start frame; the anchor and the '
  + 'length rows are media-gen\'s', () => {
  const x = got.ext;
  assert.equal(x.op.endpoint, 'alibaba/happy-wan/extend-video');
  assert.deepEqual(x.op.uploads, ['video_url']);
  assert.ok(!x.op.fields.includes('aspect_ratio'));
  assert.equal(x.op.cost, (3 + 4) * 100_000);
  assert.match(x.refused, /extend-video has no field start_image_url/);
  assert.deepEqual(x.drift, { anchor: true, limits: true });
});
