// A run cut before anything is sent costs nothing: it starts again by
// itself and the take is not counted. Three such cuts at one place hold it
// with one row in true words. Real kills; the seats and fal stand in.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PIECE, seed } from './lib/paid-kill-roads.mjs';
import { submits } from './lib/paid-kill-fal.mjs';
import { killCases } from './lib/paid-kill-testkit.mjs';

const RUN = new URL('./lib/paid-kill-run.mjs', import.meta.url).pathname;

function world(t, road = 'parts') {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cut-'));
  seed(path.join(root, 'work'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const run = (env = {}, at = 0) => {
    const p = spawnSync(process.execPath, ['--import', 'tsx', RUN, road,
      root, String(at)], { env: { ...process.env, ...env }, encoding: 'utf8' });
    if (p.signal === 'SIGKILL') return { killed: true };
    const line = `${p.stdout}`.split('\n').find((l) => l.startsWith('@@'));
    return JSON.parse(line.slice(2));
  };
  const sends = () => submits(path.join(root, 'fal.log'));
  const rows = () => ['order.json', 'held.json', 'people/held.json']
    .map((n) => path.join(root, 'work', 'jobs', 'internal', 'INT-kill', n))
    .filter((n) => fs.existsSync(n))
    .flatMap((n) => {
      const v = JSON.parse(fs.readFileSync(n, 'utf8'));
      return Array.isArray(v) ? v : v.approvals ?? [];
    });
  const made = () => fs.existsSync(path.join(root, 'work', PIECE.parts));
  return { run, sends, rows, made };
}

// the other paid makers, cut twice before a send left: pictures of
// people, the social picture, a voice (no writer: cut at its first writes)
for (const [road, cuts] of [['people', [1, 2]], ['first', [1, 1]],
  ['picture', [1, 1]], ['logo', [1, 1]], ['speech', []]]) {
  test(`${road}: two cuts before a send cost nothing`, (t) => {
    const whole = world(t, road);
    assert.equal(whole.run().ok, true);
    const w = world(t, road);
    for (const k of cuts) cut(w, k);
    if (!cuts.length) for (let i = 0; i < 2; i += 1) w.run({}, 2);
    assert.ok(w.sends() < whole.sends(), 'cut before the last send');
    const got = w.run();
    assert.equal(got.ok, true, got.why);
    assert.equal(w.sends(), whole.sends());
    assert.deepEqual(w.rows(), []);
  });
}
// cut at the k-th writing of a run: false where the run wrote fewer
const cut = (w, k = 1) => w.run({ DIE_WRITING: String(k) }).killed;

test('two cuts before the send: the next run makes it, one send, no row',
  (t) => {
    const w = world(t);
    assert.ok(cut(w));
    // as the reader met it: the second cut at the next writing, if any
    cut(w, 2);
    const got = w.run();
    assert.equal(got.ok, true, got.why);
    assert.ok(w.made());
    assert.equal(w.sends(), 1);
    assert.deepEqual(w.rows(), []);
  });

test('three cuts before the send: one row in true words, nothing bought',
  (t) => {
    const w = world(t);
    for (let i = 0; i < 3; i += 1) assert.ok(cut(w));
    for (let i = 0; i < 2; i += 1) assert.equal(w.run().ok, false);
    assert.equal(w.sends(), 0);
    assert.equal(w.rows().length, 1, JSON.stringify(w.rows()));
    assert.match(w.rows()[0].why,
      /stopped three times before anything was bought/i);
  });

// cut inside a make, before its send: the loop counts no make for it
for (const road of ['parts', 'first', 'people', 'picture']) {
  test(`${road}: two cuts inside a make cost nothing`, (t) => {
    const whole = world(t, road);
    assert.equal(whole.run().ok, true);
    const w = world(t, road);
    for (let i = 0; i < 2; i += 1) {
      assert.ok(w.run({ DIE_READING: '1' }).killed);
    }
    assert.equal(w.sends(), 0);
    const got = w.run();
    assert.equal(got.ok, true, got.why);
    assert.equal(w.sends(), whole.sends());
    assert.deepEqual(w.rows(), []);
  });
}

test('three cuts inside a make: one row, nothing bought', (t) => {
  const w = world(t, 'first');
  for (let i = 0; i < 3; i += 1) {
    assert.ok(w.run({ DIE_READING: '1' }).killed);
  }
  for (let i = 0; i < 2; i += 1) assert.equal(w.run().ok, false);
  assert.equal(w.sends(), 0);
  assert.equal(w.rows().length, 1, JSON.stringify(w.rows()));
  assert.match(w.rows()[0].why, /stopped three times before anything was/);
});

// every write of the road, before and after the send
killCases('parts');
