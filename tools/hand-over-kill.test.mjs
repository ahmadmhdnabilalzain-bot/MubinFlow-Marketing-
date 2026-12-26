// A run killed at any write of the order leaves a ruled hand-over that a
// later run finishes: round 2 filed once, no third make. Stand-ins.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { had, ruled } from './lib/had-testkit.mjs';
import { runHandOvers } from './lib/hand-over.mjs';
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
      return { text: 'The hero line, for phones.' }; }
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
const real = fs.renameSync;
const run = (w) => runHandOvers(w.file, { 'job-number': 'J' },
  { ask: w.ask }).catch(() => {});

test('killed at every write: round 2 is filed once', async (t) => {
  t.after(() => { fs.renameSync = real; });
  let k = 1;
  for (; k < 100; k += 1) {
    const w = world();
    let writes = 0;
    let dead = false;
    fs.renameSync = (...a) => {
      writes += 1;
      if (dead || writes === k) {
        dead = true;
        throw new Error('killed');
      }
      return real(...a);
    };
    await run(w);
    fs.renameSync = real;
    if (!dead) break;
    for (let i = 0; i < 3; i += 1) {
      later(w.file, 61);
      await run(w);
    }
    const rounds = w.o().records.filter((r) => r.reworked).length;
    assert.equal(rounds, 1, `killed at write ${k}`);
    assert.ok(w.n.make <= 2, `killed at write ${k}: ${w.n.make} makes`);
  }
  assert.ok(k > 5, `only ${k} writes`);
});
