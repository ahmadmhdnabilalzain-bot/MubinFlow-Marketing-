// A run cut with a question out read no answer: it is no try and no
// unusable answer. Three such cuts file one row in true words.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const RUN = new URL('./fixtures/answer-cut.mjs', import.meta.url).pathname;

function world(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ask-cut-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const run = (how = 'well') => {
    const p = spawnSync(process.execPath, ['--import', 'tsx', RUN, root,
      how], { encoding: 'utf8' });
    if (p.signal === 'SIGKILL') return { killed: true };
    return JSON.parse(p.stdout.trim().split('\n').at(-1));
  };
  const job = path.join(root, 'internal', 'INT-cut');
  const rows = () => ['order.json', 'held.json']
    .map((n) => path.join(job, n)).filter((n) => fs.existsSync(n))
    .flatMap((n) => {
      const v = JSON.parse(fs.readFileSync(n, 'utf8'));
      return Array.isArray(v) ? v : v.approvals ?? [];
    });
  const asks = () => fs.readFileSync(path.join(root, 'asks'), 'utf8').length;
  return { run, rows, asks };
}

test('two cuts, then a run: the answer is asked and read, no row', (t) => {
  const w = world(t);
  assert.ok(w.run('cut').killed);
  assert.ok(w.run('cut').killed);
  assert.deepEqual(w.rows(), []);
  assert.deepEqual(w.run(), { ok: true });
  assert.equal(w.asks(), 3);
  assert.deepEqual(w.rows(), []);
});

test('three cuts: one row in true words, and nothing more is asked', (t) => {
  const w = world(t);
  for (let i = 0; i < 3; i += 1) assert.ok(w.run('cut').killed);
  for (let i = 0; i < 2; i += 1) assert.equal(w.run().held, true);
  assert.equal(w.asks(), 3);
  assert.equal(w.rows().length, 1, JSON.stringify(w.rows()));
  assert.match(w.rows()[0].why, /stopped three times before an answer came/);
});
