// The order steps of a reel's motion (LEDGER 4vy, capability reach):
// the writer is told them, the seam refuses what the studio would
// refuse in words, builds the composition pieces, and a real render
// shows the geo labels on their own ground (4.5 to 1), a write-on in
// Arabic shaped by the seam, the alpha delivery, the loop check and
// the dialogue plan. A test here fails when the order cannot reach a
// technique.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/social-motion-steps-cases.mjs'], { cwd: root,
  encoding: 'utf8', timeout: 600_000 });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('the writer is told the steps and not the outline props', () => {
  assert.deepEqual(got.catalogue, { steps: true, needsOutline: false,
    seamNote: true });
});
test('a write-on with only its text passes; the seam shapes it', () => {
  assert.deepEqual(got.refusals.writeOnText, []);
  assert.deepEqual(got.outline.en, ['string', true, true]);
  assert.deepEqual(got.outline.ar, ['string', true, true]);
  assert.equal(got.outline.differ, true);
  assert.equal(got.outline.other, true);
});
test('every step is refused in words when it cannot be made', () => {
  const x = got.refusals;
  assert.match(x.finishBad[0], /finish look "sepia"/);
  assert.deepEqual(x.finishOk, []);
  assert.match(x.thenBad[0], /join "wobble"/);
  assert.match(x.lottieBad[0], /lottie\.make/);
  assert.match(x.riveBad[0], /rive\.file/);
  assert.match(x.keyBad[0], /no key "sparkle"/);
  assert.match(x.alphaBad[0], /alpha is true/);
  assert.match(x.batchNoHole[0], /\{\{key\}\}/);
  assert.match(x.dialogueBad[0], /dialogue is/);
});
test('a batch is one to five rows', () => {
  assert.deepEqual(got.batch, { none: 1, six: 1, ok: 0 });
});
test('the composition carries the finish, the join and the overlay', () => {
  assert.equal(got.comp.finish, 'dither');
  assert.equal(got.comp.join, 'ripple');
  assert.equal(got.comp.at, 65);
  assert.deepEqual(got.comp.clips, ['motion', 'motion-b', 'ovl0']);
  assert.deepEqual(got.comp.sources, ['plate', 'rive']);
  assert.equal(got.plain.finish, undefined);
  assert.equal(got.plain.joins, undefined);
  assert.equal(got.plain.clips, 1);
});
test('the dialogue is fitted to its line; no speaker, no call', () => {
  assert.equal(got.dialogue.record.fit.seconds, 5);
  assert.equal(got.dialogue.record.planned, false);
});
test('the geo route renders over a plate, with alpha and a loop check',
  () => {
    assert.equal(got.geo.ok, true, got.geo.message);
    assert.deepEqual(got.geo.files, ['g-alpha.webm']);
    assert.equal(got.geo.alpha, 'webm-vp9');
    assert.match(got.geo.loop, /pass|fail|held/);
    assert.equal(got.geo.mp4 && got.geo.webm, true);
  });
test('an Arabic write-on renders from its text alone', () => {
  assert.equal(got.writeOnAr.ok, true, got.writeOnAr.message);
});
