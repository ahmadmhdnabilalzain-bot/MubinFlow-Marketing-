// A new build that matches ends the old "stands" refusal and its row; the
// refused build, made again byte for byte, stays held.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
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
