// A row is judged by the talk itself, on its own shelf, never by the copy
// an old verdict keeps; and a row for work to be handed in says how.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { afterEach, mock, test } from 'node:test';
import './lib/ts-load.mjs';
import { commandNow } from './lib/hand-in.mjs';
import { handInOf, keepHandIn } from './lib/hand-in-note.mjs';
import { holdRuled } from './lib/floor-hold.mjs';
import { openRows } from './lib/held-rows.mjs';
import { sweepHeld } from './lib/held-sweep.mjs';

const START = Date.parse('2026-12-01T08:00Z');
const at = new Date(START).toISOString();
const ruled = { id: 'floor:v1', asker: 'creative-director',
  to: 'web-developer', channel: 'floor-judge', state: 'confirmed',
  stands: false, ruler: 'managing-director', answer: 'Redo it.',
  turns: [{ by: 'managing-director', kind: 'ruling', text: 'Redo it.', at },
    { by: 'web-developer', kind: 'confirm', text: 'I will.', at }] };
const acted = { ...ruled, acted: at, turns: [...ruled.turns,
  { by: 'web-developer', kind: 'event', text: 'Made again.', at }] };
const put = (f, v) => {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify(v));
};
function job() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-'));
  process.env.MF_JOBS_ROOT = root;
  const dir = path.join(root, 'internal', 'INT-f');
  const file = path.join(dir, 'order.json');
  put(file, { jobNumber: 'INT-f' });
  return { root, dir, file,
    shelf: path.join(dir, 'floor', 'talk-floor_v1.json') };
}

afterEach(() => mock.timers.reset());

test('a talk closed on its shelf drops its row, whatever an old verdict '
  + 'still holds', () => {
  mock.timers.enable({ apis: ['Date'], now: START });
  const w = job();
  put(path.join(w.dir, 'floor', 'verdict-1.json'), { talk: ruled });
  put(w.shelf, ruled);
  mock.timers.setTime(START + 11 * 60_000);
  sweepHeld(w.file, 'INT-f');
  assert.equal(openRows(w.file, 'INT-f').length, 1);
  put(w.shelf, acted);
  put(path.join(w.dir, 'floor', 'verdict-2.json'), { talk: acted });
  sweepHeld(w.file, 'INT-f');
  sweepHeld(w.file, 'INT-f');
  assert.deepEqual(openRows(w.file, 'INT-f'), []);
});

test('a floor talk waiting for its maker says how to hand the piece in',
  () => {
    mock.timers.enable({ apis: ['Date'], now: START });
    const w = job();
    put(w.shelf, ruled);
    const out = path.join(w.dir, 'floor', 'verdict-1.json');
    put(out, { talk: ruled });
    holdRuled({ out, root: w.root, job: 'INT-f' }, ruled);
    mock.timers.setTime(START + 11 * 60_000);
    sweepHeld(w.file, 'INT-f');
    const [row, ...more] = openRows(w.file, 'INT-f');
    assert.equal(more.length, 0);
    assert.match(row.why, /Hand it in with: cd .* #/);
  });

test('a talk whose own file cannot be read keeps its row, whatever a copy says',
  () => {
    mock.timers.enable({ apis: ['Date'], now: START });
    const w = job();
    put(w.shelf, ruled);
    mock.timers.setTime(START + 11 * 60_000);
    sweepHeld(w.file, 'INT-f');
    put(path.join(w.dir, 'floor', 'verdict-2.json'), { talk: acted });
    fs.writeFileSync(w.shelf, '{"id');
    sweepHeld(w.file, 'INT-f');
    assert.ok(openRows(w.file, 'INT-f').some((r) => r.talk === 'floor:v1'));
  });

test('with no note the row says who does what, and prints no command', () => {
  mock.timers.enable({ apis: ['Date'], now: START });
  const w = job();
  put(w.shelf, ruled);
  mock.timers.setTime(START + 11 * 60_000);
  sweepHeld(w.file, 'INT-f');
  const { why } = openRows(w.file, 'INT-f')[0];
  assert.match(why, /maker .* floor gate \(tools\/floor-gate\.mjs\)/);
  assert.doesNotMatch(why, /Hand it in with|\bnode\b|--/);
});

test('the command a row prints runs as copied in a new login shell', () => {
  mock.timers.enable({ apis: ['Date'], now: START });
  const w = job();
  put(w.shelf, ruled);
  const script = path.join(w.root, "a b's", 'args.cjs');
  const got = path.join(w.root, 'got.json');
  put(path.join(path.dirname(script), 'x.json'), {});
  fs.writeFileSync(script, `require('fs').writeFileSync(`
    + `${JSON.stringify(got)}, JSON.stringify(process.argv.slice(2)))`);
  const typed = ['a b', "it's $(touch x)"];
  keepHandIn(path.join(w.dir, 'floor'), ruled.id,
    commandNow({}, [script, ...typed], process.cwd()));
  mock.timers.setTime(START + 11 * 60_000);
  sweepHeld(w.file, 'INT-f');
  const line = openRows(w.file, 'INT-f')[0].why
    .split('Hand it in with: ')[1];
  const run = spawnSync('bash', ['-lc', line],
    { env: { HOME: w.root }, encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  assert.deepEqual(JSON.parse(fs.readFileSync(got, 'utf8')), typed);
});

test('two ids that read alike keep two notes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'note-'));
  keepHandIn(dir, 'floor:v1', 'one');
  keepHandIn(dir, 'floor/v1', 'two');
  assert.match(handInOf(dir, 'floor:v1'), /one/);
  assert.match(handInOf(dir, 'floor/v1'), /two/);
});

test('an unreadable record of any name keeps the row from a copy', () => {
  for (const name of ['p1-bar.json', 'verdict-1.json']) {
    mock.timers.reset();
    mock.timers.enable({ apis: ['Date'], now: START });
    const w = job();
    const own = path.join(w.dir, 'floor', name);
    put(own, { talk: ruled });
    mock.timers.setTime(START + 11 * 60_000);
    sweepHeld(w.file, 'INT-f');
    fs.writeFileSync(own, '{"ta');
    put(path.join(w.dir, 'floor', 'old.json'), { talk: acted });
    sweepHeld(w.file, 'INT-f');
    assert.ok(openRows(w.file, 'INT-f').some((r) => r.talk === 'floor:v1'),
      name);
  }
});
