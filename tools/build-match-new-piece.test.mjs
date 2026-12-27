// A new build that matches ends the old "stands" refusal and its row; the
// refused build, made again byte for byte, stays held.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { dyingAt } from './lib/dying-writes.mjs';
import { builder, page, put, read, run, seat, world }
  from './lib/build-match-testkit.mjs';

const rows = (w) => (read(w.file).approvals ?? [])
  .filter((r) => r.kind === 'held');

async function refused() {
  const w = world();
  const deps = { ask: seat(['differs'], [], true) };
  await run(w, deps, builder(w));
  await run(w, deps, builder(w));
  assert.equal(rows(w).length, 1, JSON.stringify(rows(w)));
  return w;
}

function handIn(w, html) {
  put(path.join(w.dir, 'build', 'index.html'), html);
  const o = read(w.file);
  o.records.push({ artifact: 'website-build', buildDir: 'build',
    finished: `hand-${o.records.length}` });
  fs.writeFileSync(w.file, JSON.stringify(o));
}

test('the refused build made again stays held', async () => {
  const w = await refused();
  handIn(w, fs.readFileSync(path.join(w.dir, 'build', 'index.html'), 'utf8'));
  await run(w, { ask: seat(['match'], [], true) }, builder(w));
  assert.equal(rows(w).length, 1, JSON.stringify(rows(w)));
});

test('a new build that matches takes the old refusal with it', async () => {
  const w = await refused();
  handIn(w, page(77));
  const got = await run(w, { ask: seat(['match'], [], true) }, builder(w));
  assert.equal(got.ok, true, got.message);
  assert.deepEqual(rows(w), []);
  assert.deepEqual((read(w.file).talks ?? []).filter((t) => t.lifted === false
    && !t.acted), []);
});

const first = (w) => fs.readFileSync(path.join(w.dir, 'build',
  'index.html'), 'utf8');
const match = (w) => run(w, { ask: seat(['match'], [], true) }, builder(w));

test('the refused bytes back after another matched: held, one row',
  async () => {
    const w = await refused();
    const bytes = first(w);
    handIn(w, page(77));
    await match(w);
    handIn(w, bytes);
    for (let n = 0; n < 3; n += 1) assert.equal((await match(w)).ok, false);
    assert.equal(rows(w).length, 1, JSON.stringify(rows(w)));
    handIn(w, page(78));
    assert.equal((await match(w)).ok, true);
    assert.deepEqual(rows(w), []);
  });

test('a death at any write of the pass: the next run finishes it',
  async () => {
    const clean = await refused();
    handIn(clean, page(77));
    const writes = await dyingAt(0, () => match(clean));
    for (let at = 1; at <= writes; at += 1) {
      const w = await refused();
      handIn(w, page(77));
      await dyingAt(at, () => match(w));
      await match(w);
      await match(w);
      assert.deepEqual(rows(w), [], `write ${at} of ${writes}`);
      assert.deepEqual((read(w.file).talks ?? []).filter((t) =>
        t.lifted === false && !t.acted), [], `write ${at}`);
    }
  });
