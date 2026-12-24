// The client file door of the social order (LEDGER 4vy, capability
// reach pu-file-door and f-restyle; rows t20, t31, t33, t16, t17): a
// client attaches a 3D model, a Lottie, a Rive file or a clip on the
// order form; the file is read by its bytes and kept with the client's
// rights line; the writer is told its id; the steps that use it read it
// and refuse in words what the order lacks. A client's clip is made
// again only by Muse Video 2.0 (a new look) or Happy Wan (its movement
// on the piece's picture), its price recorded. Each test
// fails when the door is taken away. The model's call is a recorded
// stand-in; the studio renders are real.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const run = (file) => {
  const r = spawnSync(process.execPath, ['--import', 'tsx', file],
    { cwd: root, encoding: 'utf8', timeout: 1_500_000 });
  return { r, got: r.status === 0 ? JSON.parse(r.stdout.trim()
    .split('\n').at(-1)) : null };
};
const files = run('tools/lib/social-motion-files-cases.mjs');
const film = run('tools/lib/social-motion-files-film-cases.mjs');
const g = files.got;
const f = film.got;

test('the cases ran', () => {
  assert.equal(files.r.status, 0, files.r.stderr);
  assert.equal(film.r.status, 0, film.r.stderr);
});
test('a file is known by its bytes, not its name', () => {
  assert.deepEqual(g.kinds, { glb: 'glb', lottie: 'lottie', rive: 'rive',
    clip: 'clip' });
  assert.equal(g.checks.junk.ok, false);
  assert.match(g.checks.junk.reasons[0], /none of a GLB model/);
});
test('good files pass and over-limit files are refused in words', () => {
  for (const k of ['glb', 'lottie', 'rive', 'clip']) {
    assert.equal(g.checks[k].ok, true, k);
  }
  assert.match(g.checks.heavy.reasons[0], /600000 triangles; .*500000/);
  assert.match(g.checks.short.reasons[0], /4 to 30 s/);
  assert.match(g.checks.bigLottie.reasons[0], /limit is 500000/);
  assert.match(g.checks.badLottie.reasons[0], /cannot be read/);
});
test('the order keeps a file by id with the client\'s rights line', () => {
  assert.equal(g.attach.ok, true);
  assert.equal(g.attach.id, 'tick-mark');
  assert.equal(g.attach.holder, 'the client');
  assert.equal(g.attach.licence, 'Supplied by the client');
  assert.equal(g.attach.sha, 64);
  assert.equal(g.attach.refused, false);
  assert.deepEqual(g.files.ids, ['cube', 'my-bird', 'promo-clip',
    'tick-mark']);
  assert.equal(g.files.once, 1);
  assert.equal(g.files.there, true);
  assert.equal(g.files.other, 0);
});
test('the writer is told the ids of the order\'s files', () => {
  assert.equal(g.files.text, 4);
  assert.equal(g.files.none, '');
  assert.match(f.seam.told[0], /The client's own files/);
  assert.match(f.seam.told[0], /promo-clip: clip/);
});
test('a step that names a file the order lacks is refused in words', () => {
  const x = g.refusals;
  assert.deepEqual(x.lottieOk, []);
  assert.match(x.lottieGhost[0], /"ghost" is not a file of this order/);
  assert.match(x.lottieWrongKind[0], /is a rive, not a lottie/);
  assert.match(x.lottieBoth[0], /not both/);
  assert.match(x.lottieNoFiles[0], /the order holds no client file/);
  assert.deepEqual(x.makeStill, []);
  assert.deepEqual(x.riveOk, []);
  assert.match(x.riveSample[0], /stock character is never offered/);
  assert.match(x.riveWrongKind[0], /is a lottie, not a rive/);
  assert.match(x.riveGhost[0], /a Rive file the client attached/);
  assert.deepEqual(x.glbOk, []);
  assert.match(x.glbGhost[0], /scene-3d\.file: "ghost"/);
  assert.match(x.glbNoName[0], /name the id of one of the order/);
  assert.match(x.glbWrongKind[0], /is a lottie, not a glb/);
});
test('a client\'s Lottie, Rive file and 3D model render for real', () => {
  for (const k of ['lottie', 'rive', 'glb']) {
    assert.equal(g.renders[k].ok, true, `${k}: ${g.renders[k].message}`);
    assert.equal(g.renders[k].mp4, true, k);
  }
  assert.equal(g.renders.ghost.ok, false);
  assert.match(g.renders.ghost.message, /not a file of this order/);
});
test('a clip ask is refused in words before any spend', () => {
  const x = f.faults;
  assert.deepEqual(x.ok, []);
  assert.match(x.ghost[0], /"x" is not a file of this order/);
  assert.match(x.wrongKind[0], /is a lottie, not a clip/);
  assert.match(x.mode[0], /"restyle".*"motion"/);
  assert.match(x.scene[0], /scene is the words/);
  assert.match(x.extra[0], /no key "shots"/);
  assert.match(x.noFiles[0], /holds no client file/);
});
test('restyle is Muse and motion is Happy Wan, nothing else (4pa)', () => {
  assert.deepEqual(f.models, ['happy_wan', 'muse_video_2_0']);
  assert.equal(f.made.restyle.model, 'muse_video_2_0');
  assert.equal(f.made.restyle.fn, 'video-to-video');
  assert.equal(f.made.motion.model, 'happy_wan');
  assert.equal(f.made.motion.fn, 'reference-to-video');
  assert.equal(f.plans.restyle.endpoint, 'meta/muse-video-2/video-to-video');
  assert.deepEqual(f.plans.restyle.uploads, ['video_urls']);
  assert.equal(f.plans.motion.endpoint,
    'alibaba/happy-wan/reference-to-video');
  assert.deepEqual(f.plans.motion.uploads, ['reference_video_urls',
    'reference_image_urls']);
  for (const m of ['restyle', 'motion']) {
    assert.equal(f.plans[m].ok, true, f.plans[m].message);
    assert.ok(f.plans[m].costMicros > 0);
  }
});
test('the clip, its rights and its length stay with the film', () => {
  for (const m of ['restyle', 'motion']) {
    assert.equal(f.made[m].route, 'clip-restyle');
    assert.equal(f.made[m].rights, 'the client');
    assert.equal(f.made[m].within, true);
    assert.equal(f.made[m].ms, 5000);
  }
  assert.equal(f.sent[0].plate, undefined);
  assert.ok(f.sent[1].plate > 0, 'motion sends the plate as the subject');
});
test('a clip is sent whatever figure is on the order; its price is told',
  () => {
    assert.equal(f.over.error, undefined);
    assert.ok(f.over.spend > 0);
    assert.equal(f.sent.length, 2);
  });
test('the seam is the form\'s door: kept per order, refused', () => {
  assert.equal(f.attachDoor.ok, true);
  assert.equal(f.attachDoor.id, 'tick-two');
  assert.equal(f.attachDoor.refused, true);
  assert.match(f.attachDoor.why, /none of a GLB model/);
  assert.deepEqual(f.attachDoor.mine, ['tick-two']);
  assert.deepEqual(f.attachDoor.other, ['promo-clip', 'tick']);
});
test('the film route and the order seam carry the clip ask', () => {
  assert.equal(f.viaGen, 'clip-restyle');
  assert.match(f.noFile, /not a file of this order/);
  assert.equal(f.seam.ok, true, f.seam.message);
  assert.equal(f.seam.repaired, 1);
  assert.match(f.seam.told[1], /motion: film\.from: "ghost"/);
  assert.equal(f.seam.route, 'clip-restyle');
  assert.equal(f.seam.form, 'cinematic');
  assert.deepEqual(f.seam.files, ['p1.mp4', 'p1.png']);
});
