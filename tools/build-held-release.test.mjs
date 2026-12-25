// A build comparison held for a missing confirmation: after a release, or
// a run that died as it was asked, the same step asks that alone. The yes
// lets the same build on: nothing is built again, and no held row stays.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import './lib/open-hold-for-tests.mjs';
import { buildMatchStep } from './lib/build-match-step.mjs';
import { fileSha } from './lib/build-folder.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
};
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const heldRows = (w) => (read(w.file).approvals ?? [])
  .filter((r) => r.kind === 'held');

/** An order whose build differs from its picture. `w.yes`: does the
 * director confirm the ruling; `w.stands`: what the manager rules. */
function world(stands) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'held-match-'));
  const image = put(path.join(dir, 'preview.png'), 'approved');
  put(path.join(dir, 'build', 'index.html'), '<h1>build 1</h1>');
  const file = put(path.join(dir, 'order.json'), JSON.stringify({
    orderId: 'o-1', client: 'demo', records: [{ artifact: 'website-build',
      buildDir: 'build', finished: 'a' }], keptPreviews: [{ concept: 'c-1',
      image, sha256: fileSha(image) }] }));
  return { dir, file, stands, yes: false, asked: [] };
}

const answer = (w, q) => {
  if (q.step !== 'talk') {
    return JSON.stringify({ verdict: 'differs', note: 'the headline' });
  }
  if (q.task.includes('"stands"')) return ruled('My decision.', w.stands);
  if (!q.task.includes('this ruling')) return 'Understood.';
  if (w.yes === 'dies') throw new Error('the run stopped here');
  return w.yes ? had('I have it.')
    : JSON.stringify({ confirmed: false, words: 'Say it again.' });
};

/** A builder whose repair is a new build that is filed: with `spend` the
 * repairs are used up and the order is told it is held. */
function builder(w) {
  w.builds = 1;
  return async () => {
    w.builds += 1;
    put(path.join(w.dir, 'build', 'index.html'), `<h1>${w.builds}</h1>`);
    return { records: [{ artifact: 'website-build', buildDir: 'build',
      finished: `r${w.builds}` }], doc: { envelope: { version: 1 },
      body: {} } };
  };
}
const flow = { main: async ([, file, rec]) => {
  const o = read(file);
  fs.writeFileSync(file, JSON.stringify({ ...o,
    records: [...o.records, read(rec)] }));
} };

const run = (w) => buildMatchStep({ file: w.file, jobNumber: 'J1', flow,
  maker: w.maker ??= builder(w),
  deps: { jobsRoot: w.dir, loop: config(false),
    ask: async (q) => {
      w.asked.push(q.step);
      return { model: 'claude-opus-5-6', costUsd: 0, text: answer(w, q) };
    },
    capture: (_from, to) => { put(to, 'shot'); } } });

const release = async (w) => {
  for (const r of heldRows(w)) {
    await releaseRow(w.file, r.order,
      { matter: r.matter, words: 'Ask again.', by: 'account-manager' });
  }
};

test('released, the yes lets the same build on', async () => {
  const w = world(true);
  assert.equal((await run(w)).ok, false);
  assert.equal(heldRows(w).length, 1);
  assert.ok(read(w.file).buildMatchTold, 'the order was told it is held');
  const builds = w.builds;
  await release(w);
  w.yes = true;
  w.asked = [];
  const got = await run(w);
  assert.equal(got.ok, true, got.message);
  assert.ok(w.asked.length && w.asked.every((s) => s === 'talk'),
    `only the talk is asked: ${w.asked}`);
  assert.equal(w.builds, builds, 'nothing is built again');
  assert.deepEqual(heldRows(w), []);
});

test('released and still no yes: held, one row', async () => {
  const w = world(true);
  await run(w);
  await release(w);
  w.asked = [];
  assert.equal((await run(w)).ok, false);
  assert.ok(w.asked.length, 'the side is asked again');
  assert.equal(heldRows(w).length, 1);
});

test('a confirmed ruling against the build keeps its row', async () => {
  const w = world(false);
  await run(w);
  await release(w);
  w.yes = true;
  assert.equal((await run(w)).ok, false);
  assert.deepEqual(heldRows(w).map((r) => r.to), ['account-manager']);
});

test('a run that died as it was asked goes on, on the yes', async () => {
  const w = world(true);
  w.yes = 'dies';
  await assert.rejects(run(w).then((r) => {
    if (!r.ok) throw new Error(r.message);
  }), /stopped here/);
  w.yes = true;
  w.asked = [];
  const got = await run(w);
  assert.equal(got.ok, true, got.message);
  assert.deepEqual(heldRows(w), []);
});
