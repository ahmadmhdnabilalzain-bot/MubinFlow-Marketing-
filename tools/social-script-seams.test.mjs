// The script-first doors of the social order on the real seams (LEDGER
// 4xa): the plan holds every video's script and makes no video; a video
// is made only from its approved or edited-and-checked script; a failing
// edit is returned and never used; makeSet is never reached. The case
// runs under tsx in a child, on recorded stand-ins (nothing is spent).
import './lib/own-site-fixture.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import './lib/ts-load.mjs';
const { scriptFaults } = await import('./lib/social-order-script.mjs');

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/social-script-seams-cases.mjs'], { cwd: root,
  encoding: 'utf8', timeout: 280_000 });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the case ran', () => { assert.equal(r.status, 0, r.stderr); });
test('the plan has a script for every video and no video is made', () => {
  // package 1 of org/packages.json: 12 pieces, 3 motion + 3 cinematic
  assert.equal(got.plan.pieces, 12);
  assert.equal(got.plan.videos, 6);
  assert.equal(got.plan.videosMade, 0);
  assert.equal(got.plan.filmCallsAtPlan, 0);
  assert.match(got.plan.firstScript, /^Length: \d+ seconds\nShot 1/);
  assert.match(got.plan.firstScript, /Voice: /);
  assert.match(got.plan.firstScript, /On-screen text: /);
});
test('planted: a live order never reaches makeSet', () => {
  assert.equal(got.plan.makeSetCalls, 0);
  assert.equal(got.review.makeSetCalls, 0);
});
test('only approved or edited-and-checked scripts are made early', () => {
  assert.equal(got.answers.approvedMade, true);
  assert.equal(got.answers.editedMade, true);
  assert.equal(got.answers.editedLine, 'Warm bread, ready at seven.');
  assert.equal(got.beforeDeadline.made, 2);
  assert.equal(got.beforeDeadline.open, 4);
});
test('planted: an edit that fails the checks is returned, not used', () => {
  assert.equal(got.answers.returnedStatus, 'open');
  assert.ok(got.answers.returnedReasons.length > 0);
  assert.ok(got.answers.returnedReasons.every((x) => !/4sv|rule/.test(x)));
  assert.equal(got.review.returnedKept, true);
});
test('after the window every video is made and the month is shown', () => {
  assert.equal(got.review.videosMade, 6);
  assert.equal(got.review.allWaiting, true);
  assert.equal(got.review.shownTogether, true);
});
test('a comment on a script is not held as an edited script', () => {
  const w = { film: { shots: [{ seconds: 5, scene: 'desk',
    line: 'One door.' }] } };
  assert.deepEqual(scriptFaults('calmer, and name us', w), []);
  assert.equal(scriptFaults('Voice: Another line.', w).length, 1);
});
test('new words on a made video wait for a new approval', () => {
  assert.equal(got.changed.words, 'open');
  assert.equal(got.changed.wordsHeld, 'held');
  assert.match(got.changed.wordsScript, /Open from seven/);
});
test('a music change is rendered and shown with no new approval', () => {
  assert.equal(got.changed.music, 'approved');
  assert.equal(got.changed.musicShown, 'waiting');
});
test('planted: a fix may not change an approved script', () => {
  assert.match(got.fix.refused, /change the approved script/);
  assert.equal(got.fix.rendered, 0);
});
