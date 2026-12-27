// A new piece that passes its whole review ends the old "stands" refusal;
// the refused piece itself stays held.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { dyingAt } from './lib/dying-writes.mjs';
import { lifting } from './lib/had-testkit.mjs';
import { order, run } from './lib/page-review-testkit.mjs';

const door = { door: async (q) => {
  const said = lifting(q.task, 'defect');
  const text = said ?? (q.step === 'met' ? '{"met":true,"words":"Met."}'
    : q.task.includes('--- the ruling')
      ? '{"confirmed":true,"words":"I have it."}'
      : '{"stands":true,"words":"It stands."}');
  return { costUsd: 0, model: 'judge-test', text };
} };

function build(file, name, words) {
  const dir = path.join(path.dirname(file), name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'),
    `<meta charset="utf-8"><h1>${words}</h1><p>Words.</p>`);
  const o = JSON.parse(fs.readFileSync(file, 'utf8'));
  o.records.push({ artifact: 'website-build', kind: 'make', buildDir: name });
  fs.writeFileSync(file, JSON.stringify(o));
}

async function refused() {
  const file = order();
  let got;
  for (let n = 1; n <= 5; n += 1) {
    build(file, `b${n}`, `Page number ${n}`);
    got = await run(file, 3, door);
    if (got.order.talks?.some((t) => t.ruler)) break;
  }
  return { file, got };
}
const rows = (got) => (got.order.approvals ?? [])
  .filter((r) => r.kind === 'held');

test('the refused piece stays held, also on a second look', async () => {
  const { file, got } = await refused();
  assert.equal(got.done.ok, false);
  const again = await run(file, 9, door);
  assert.equal(again.done.ok, false);
});

test('a new piece that passes is not held by the old talk', async () => {
  const { file } = await refused();
  build(file, 'better', 'A much better page');
  const got = await run(file, 9, door);
  assert.deepEqual(got.done, { ok: true });
  assert.deepEqual(rows(got), []);
});

const words = 'A much better page';
/** The bytes of the build the talk was refused on, handed in again. */
function again(file, from, name) {
  build(file, name, 'x');
  fs.copyFileSync(path.join(path.dirname(file), from, 'index.html'),
    path.join(path.dirname(file), name, 'index.html'));
}
const lastBuild = (got) => got.order.records.filter((r) => r.artifact
  === 'website-build').at(-1).buildDir;

test('the refused words back after a pass: held, one row', async () => {
  const { file, got } = await refused();
  const old = lastBuild(got);
  build(file, 'better', words);
  await run(file, 9, door);
  again(file, old, 'back');
  let last;
  for (let n = 0; n < 3; n += 1) last = await run(file, 9, door);
  assert.equal(last.done.ok, false);
  assert.equal(rows(last).length, 1, JSON.stringify(rows(last)));
  build(file, 'newer', 'Another much better page');
  const after = await run(file, 9, door);
  assert.deepEqual(after.done, { ok: true });
  assert.deepEqual(rows(after), []);
});

test('a death at any write of the pass: the next run finishes it',
  async () => {
    const world = async () => {
      const { file } = await refused();
      build(file, 'better', words);
      return file;
    };
    const clean = await world();
    const writes = await dyingAt(0, () => run(clean, 9, door));
    for (let at = 1; at <= writes; at += 1) {
      const file = await world();
      await dyingAt(at, () => run(file, 9, door));
      await run(file, 9, door);
      const got = await run(file, 9, door);
      assert.deepEqual(got.done, { ok: true }, `write ${at} of ${writes}`);
      assert.deepEqual(rows(got), [], `write ${at}`);
    }
  });
