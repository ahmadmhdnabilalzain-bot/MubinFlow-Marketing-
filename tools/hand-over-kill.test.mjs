// A run killed at any write of the order leaves a ruled hand-over that a
// later run finishes: round 2 filed once, no third make. Stand-ins.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { had, ruled } from './lib/had-testkit.mjs';
import { handOverProblems, runHandOvers } from './lib/hand-over.mjs';
import { directorSignOff } from './lib/visual-flow-records.mjs';
import { later } from './lib/hand-over-later-testkit.mjs';

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kill-'));
  fs.writeFileSync(path.join(dir, 'doc.md'), 'The hero line.');
  const file = path.join(dir, 'order.json');
  const made = { artifact: 'website-design', role: 'graphic-designer',
    round: 1, files: ['doc.md'] };
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J', records: [
    { ...made, kind: 'make' },
    { artifact: 'website-build', role: 'web-developer', kind: 'make' },
    directorSignOff({}, { ...made, role: 'creative-director' },
      { version: 1, model: 'x' })] }));
  const n = { make: 0 };
  const ask = async ({ task }) => {
    if (task.includes('cannot stay as it is')) { n.make += 1;
      return { text: '{"kind":"document","document":"For phones."}' }; }
    if (task.includes('Confirm or not')) {
      return { text: '{"settled":true,"words":"ok"}' }; }
    if (task.includes('Rule on it')) return { text: ruled('Name it.', false) };
    if (task.includes('"confirmed"')) return { text: had('I have it.') };
    if (task.includes('Answer the open')) return { text: 'For phones.' };
    return { text: JSON.stringify({ 'website-design': { usable: false,
      words: 'Which screen?' } }) };
  };
  return { file, ask, n,
    o: () => JSON.parse(fs.readFileSync(file, 'utf8')) };
}
const real = { renameSync: fs.renameSync,
  writeFileSync: fs.writeFileSync };
/** Every write from the `k`-th on fails, as after a kill. */
function killAt(k) {
  const state = { writes: 0, dead: false };
  for (const [name, call] of Object.entries(real)) {
    fs[name] = (...a) => {
      state.writes += 1;
      if (state.dead || state.writes === k) {
        state.dead = true;
        throw new Error('killed');
      }
      return call(...a);
    };
  }
  return state;
}
const run = (w) => runHandOvers(w.file, { 'job-number': 'J' },
  { ask: w.ask }).catch(() => {});

test('killed at every write: the ruled version never counts', async (t) => {
  t.after(() => Object.assign(fs, real));
  let k = 1;
  for (; k < 200; k += 1) {
    const w = world();
    const state = killAt(k);
    await run(w);
    Object.assign(fs, real);
    if (!state.dead) break;
    const at = `killed at write ${k}`;
    const ruled = (w.o().talks ?? []).some((x) => x.stands === false);
    if (ruled) assert.ok(handOverProblems(w.o()).length > 0, at);
    for (let i = 0; i < 2; i += 1) {
      later(w.file, 61);
      await run(w);
    }
    const o = w.o();
    const rounds = o.records.filter((r) => r.reworked).length;
    assert.ok(rounds === 1 || o.approvals?.length, `${at}: no round, no row`);
    assert.ok(w.n.make <= 2, `${at}: ${w.n.make} makes`);
  }
  assert.ok(k > 5, `only ${k} writes`);
});
