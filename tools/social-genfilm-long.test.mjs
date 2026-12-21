// LEDGER 4wi (owner: reels up to 1 minute, 30 to 45 s standard): a long
// generated film is planned as a script cut into shots and job waves,
// its length and spend are checked before anything is made, and a real
// order reaches it. A 60 s ask plans and passes, a 61 s ask is refused,
// a 45 s ask is the default suggestion, and the spend check refuses an
// over-cap film. Fake doors; nothing is sent. The cases run under tsx.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { LIMITS, filmRefusal } from './lib/social-genfilm-plan.mjs';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/social-genfilm-long-cases.mjs'], { cwd: root,
  encoding: 'utf8', maxBuffer: 1 << 24 });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('the limits are the owner\'s: 60 s total, shots of 2 to 8 s', () => {
  assert.equal(LIMITS.totalSeconds, 60);
  assert.equal(LIMITS.shots, 12);
  assert.deepEqual([LIMITS.minShot, LIMITS.maxShot], [2, 8]);
});
test('a 60 s ask plans and passes: the script is cut into shots within '
  + 'the model\'s own length, then into job waves', () => {
  const x = got.sixty;
  assert.deepEqual(x.faults, []);
  assert.deepEqual(x.again, []);
  assert.equal(x.total, 60);
  assert.ok(x.longest <= LIMITS.maxShot && x.shortest >= LIMITS.minShot);
  assert.equal(x.shots, 12);
  assert.deepEqual(x.cut, [2, 2, 2, 2, 2, 2]);
  // the first shot starts on the plate; each later one waits for the
  // shot before it (the chain), so a video job is its own wave
  assert.equal(x.jobs, 13);
  assert.deepEqual(x.waves[0], ['frame-s1']);
  assert.equal(x.waves.flat().length, 13);
  assert.equal(x.waves.at(-1)[0], 'video-s12');
});
test('a 61 s ask is refused in words, free, and nothing is planned', () => {
  assert.match(got.sixtyOne.faults.join(' '), /61 s; 60 s is the limit/);
  assert.equal(got.sixtyOne.film, null);
  assert.match(got.sixtyOneShots.join(' '), /61 s at the longest/);
  assert.deepEqual(filmRefusal({ shots: [...Array(7).fill(8), 4]
    .map((seconds) => ({ scene: 'Loaves on a tray', seconds })) }), []);
});
test('a 45 s ask is the default suggestion and the standard', () => {
  assert.deepEqual(got.dflt.faults, []);
  assert.equal(got.dflt.total, 45);
  assert.deepEqual(got.dflt.suggestion, { seconds: 45,
    standard: [30, 45], max: 60 });
  assert.equal(got.dflt.klass, 'standard');
  assert.deepEqual(got.dflt.classes, ['short', 'standard', 'standard',
    'long', 'long']);
});
test('the spend check refuses an over-cap film before any call', () => {
  assert.match(got.over.error, /estimated at \$3\.00/);
  assert.match(got.over.error, /passes the order's cap of \$2\.50/);
  assert.match(got.over.error, /nothing was made/);
  assert.equal(got.over.calls, 0);
  // what the order has already spent counts against the same cap
  assert.match(got.spentOver.error, /\$1\.00 already spent/);
  assert.equal(got.spentOver.calls, 0);
  // no cap on the order, no check, nothing made
  assert.match(got.noBudget.error, /holds no spend cap/);
});
test('a film inside the cap is made, its estimate on the record', () => {
  assert.equal(got.fits.error, undefined);
  assert.equal(got.fits.spend, 3);
  assert.equal(got.scriptFits.error, undefined);
  assert.equal(got.scriptFits.long.class, 'standard');
  assert.equal(got.scriptFits.long.usd, 2.25);
  assert.equal(got.scriptFits.long.waves, 7);
});
test('a spoken beat keeps one line, on its first shot, and the voice '
  + 'and the speaker\'s picture are counted in the estimate', () => {
  const x = got.spoken;
  assert.deepEqual(x.faults, []);
  assert.equal(x.lines, 1);
  assert.equal(x.first, true);
  assert.equal(x.total, 45);
  assert.match(x.twoLines.join(' '), /one spoken line/);
  assert.equal(x.speech, 1);
  assert.ok(x.estimate > 2.25, 'speech and picture add to 45 s of shots');
});
test('a real order reaches the long film: the film record carries its '
  + 'class, cut and waves, and a 61 s ask goes back to the writer', () => {
  const x = got.reach;
  assert.equal(x.ok, true, x.message);
  assert.deepEqual(x.long, { class: 'long', seconds: 60, beats: 6,
    waves: 13 });
  assert.equal(x.shots, 12);
  assert.equal(x.calls, 12);
  const y = got.reachBad;
  assert.equal(y.ok, true);
  assert.equal(y.repairs, 1);
  assert.match(y.why, /61 s; 60 s is the limit/);
  assert.equal(y.mades, 45);
});
