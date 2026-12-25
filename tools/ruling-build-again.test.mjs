// A ruling against a build while a paid repair is left: the builder is
// given the ruling's words and builds once more; no held row until none is.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/open-hold-for-tests.mjs';
import { buildMatchStep } from './lib/build-match-step.mjs';
import { fileSha } from './lib/build-folder.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const RULING = 'Lift the headline above the picture.';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
};

const said = (q) => {
  if (q.step !== 'talk') {
    return JSON.stringify({ verdict: 'differs', note: 'the headline' });
  }
  if (q.task.includes('"stands"')) return ruled(RULING, false);
  return q.task.includes('this ruling') ? had('I have the ruling.')
    : 'Understood.';
};

/** `plan`: what each asking of the builder does: 'new', 'same', 'refuse'. */
function world(plan) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'build-again-'));
  const picture = put(path.join(dir, 'preview.png'), 'approved');
  put(path.join(dir, 'build', 'index.html'), '<h1>build 1</h1>');
  const file = put(path.join(dir, 'order.json'), JSON.stringify({
    orderId: 'o-1', client: 'demo', records: [{ artifact: 'website-build',
      buildDir: 'build', finished: 'a' }], keptPreviews: [{ concept: 'c-1',
      image: picture, sha256: fileSha(picture) }] }));
  const asked = [];
  const maker = async (q) => {
    asked.push(q.differences);
    const does = plan[asked.length - 1];
    if (does === 'refuse') return { ok: false, code: 'failed', message: 'no' };
    if (does === 'new') {
      put(path.join(dir, 'build', 'index.html'), `<h1>${asked.length}</h1>`);
    }
    return { records: [{ artifact: 'website-build', buildDir: 'build',
      finished: `r${asked.length}` }],
    doc: { envelope: { version: 1 }, body: {} } };
  };
  const flow = { main: async ([, at, rec]) => fs.writeFileSync(at,
    JSON.stringify({ ...read(at),
      records: [...read(at).records, read(rec)] })) };
  const step = (withMaker = true) => buildMatchStep({ file, jobNumber: 'J1',
    flow, maker: withMaker ? maker : undefined, deps: { jobsRoot: dir,
      ask: async (q) => ({ model: 'claude-opus-5-6', costUsd: 0,
        text: said(q) }), loop: config(false),
      capture: (from, to) => put(to, 'shot') } });
  const rows = () => (read(file).approvals ?? []).filter((r) =>
    r.kind === 'held');
  return { step, asked, rows };
}

test('the same page again: the builder gets the ruling and builds once more',
  async () => {
    const w = world(['same', 'new']);
    await w.step();
    assert.equal(w.asked.length, 2);
    assert.ok(w.asked[1].includes(RULING));
  });

test('a refused repair: the next run gives the builder the ruling',
  async () => {
    const w = world(['refuse', 'new']);
    await w.step();
    assert.deepEqual(w.rows(), []);
    await w.step();
    assert.ok(w.asked[1]?.includes(RULING));
  });

test('no builder yet: once one is connected it gets the ruling', async () => {
  const w = world(['new', 'new']);
  await w.step(false);
  assert.deepEqual(w.rows(), []);
  await w.step();
  assert.ok(w.asked[0]?.includes(RULING));
});

test('both repairs spent: held once, and nothing more is built', async () => {
  const w = world(['new', 'new']);
  await w.step();
  await w.step();
  assert.equal(w.asked.length, 2);
  assert.equal(w.rows().length, 1);
});
