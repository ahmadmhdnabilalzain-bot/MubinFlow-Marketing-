// The real command, stopped on a held talk and started again: it takes up
// the talk it filed, asks only the silent side, once, and buys nothing
// twice. Stand-in seats; no order, so no clock.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('..', import.meta.url));
const CRAFT = path.join(REPO, 'skills/web-developer/library/craft');

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-cmd-'));
  const floor = path.join(dir, 'skills/web-developer/library/floor');
  fs.mkdirSync(path.join(floor, 'added'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'org'));
  fs.cpSync(path.join(REPO, 'org/runtime.json'),
    path.join(dir, 'org/runtime.json'));
  for (const [from, to] of [['type', 'type.md'], ['art', 'art.md'],
    ['3d', 'added/three-d.md']]) {
    fs.cpSync(path.join(CRAFT, `study-set-${from}.md`),
      path.join(floor, to));
  }
  return dir;
}

/** One run of the command; `quiet` silences the checker's later calls. */
function run(dir, quiet) {
  const log = path.join(dir, 'calls.log');
  fs.rmSync(log, { force: true });
  const got = spawnSync(process.execPath, ['--import', 'tsx',
    'tools/floor-guidelines.mjs', '--root', dir, '--members',
    'tools/lib/floor-resume-seats.mjs', '--parts-dir',
    path.join(dir, 'parts')], { cwd: REPO, encoding: 'utf8',
    env: { ...process.env, FLOOR_ROOT: dir, FLOOR_LOG: log,
      FLOOR_QUIET: quiet ? '1' : '', MF_JOBS_ROOT: '',
      ANTHROPIC_BASE_URL: 'http://127.0.0.1:9' } });
  const calls = fs.existsSync(log)
    ? fs.readFileSync(log, 'utf8').trim().split('\n') : [];
  const talks = JSON.parse(fs.readFileSync(
    path.join(dir, 'parts/talks.json'), 'utf8'));
  return { out: got.stdout + got.stderr, status: got.status, calls, talks };
}

const silences = (t) => t.turns
  .filter((x) => / gave no words when asked$/.test(x.text));

test('a silent side is on the filed talk and was asked once', () => {
  const dir = world();
  const first = run(dir, true);
  assert.match(first.out, /HELD for the operator/);
  assert.equal(first.calls.filter((c) => c === 'silent').length, 1);
  assert.deepEqual(silences(first.talks[0]).map((x) => x.by),
    ['creative-director']);
});

test('started again it takes up that talk and buys nothing twice', () => {
  const dir = world();
  const [filed] = run(dir, true).talks;
  const still = run(dir, true);
  assert.deepEqual(still.calls, ['silent']);
  assert.equal(silences(still.talks[0]).length, 2);
  const again = run(dir, false);
  assert.match(again.out, /ACCEPTED/, again.out);
  assert.deepEqual(again.calls, ['checker']);
  const [done] = again.talks;
  assert.equal(done.state, 'confirmed');
  // the same record goes on: what was filed stands, silences and times
  assert.deepEqual(done.turns.slice(0, still.talks[0].turns.length),
    still.talks[0].turns);
  assert.equal(done.turns[0].at, filed.turns[0].at);
});
