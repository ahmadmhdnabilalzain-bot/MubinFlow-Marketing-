// The plan trace inside the order (W-PLAN-TRACE): the real writer loop
// and the real order seams, the film's doors and the describer faked.
// A claim the step did not read, a missing beat, a shot the film does
// not show and a prompt that drifted are each caught; the sheet goes
// on the record. Runs under tsx in a child (the seams import TS).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/plan-trace-cases.mjs'], { cwd: root, encoding: 'utf8' });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('a claim the step did not read and a missing beat go back to the '
  + 'writer before any call', () => {
  assert.equal(got.claims.repairs, 1);
  assert.ok(got.claims.reasons.some((x) => /not a section this step/
    .test(x)));
  assert.ok(got.claims.reasons.some((x) => /beats hook, problem/.test(x)));
  assert.equal(got.claims.ok, true);
});
test('every shot prompt keeps its shot id and is on the record', () => {
  assert.deepEqual(got.shotIds, ['s1', 's2', 's3', 's4', 's5']);
  assert.ok(got.prompts.every((p) => p.held));
});
test('planted: a film description that leaves a shot out returns the '
  + 'piece with that reason, the seat is not asked, the sheet is filed',
() => {
  assert.equal(got.sheet.repairs, 1);
  assert.match(got.sheet.reason, /shot s4 of the plan is missing/);
  assert.equal(got.sheet.seatCalls, 1);
  assert.equal(got.sheet.describes, 2);
  assert.equal(got.sheet.ok, true);
  assert.equal(got.sheet.file, true);
  assert.deepEqual(got.sheet.rows, ['s1:match', 's2:match', 's3:match',
    's4:match', 's5:match']);
});
test('planted: a prompt that gained a crowd and a banner is named', () => {
  assert.equal(got.drift.goodFaults, 0);
  assert.equal(got.drift.faults.length, 2);
});
test('a post: its picture prompt and its picture are held to the plan',
() => {
  assert.equal(got.post.drift.length, 2);
  assert.equal(got.post.clean.length, 0);
  assert.match(got.post.returned[0], /plan's picture is missing/);
  assert.equal(got.post.ok, true);
});
