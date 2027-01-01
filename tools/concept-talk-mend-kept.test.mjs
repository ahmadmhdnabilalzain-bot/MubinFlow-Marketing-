// A concept made again on a ruling stays made: a run that dies after the
// maker filed it never asks the maker a second time (concept-talk).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { hearConcept } from './lib/concept-talk.mjs';
import { talksAt } from './lib/talks.mjs';

test('a concept made on the ruling is not made again', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'con-mend-'));
  const orderFile = path.join(dir, 'order.json');
  fs.writeFileSync(orderFile, '{"jobNumber":"INT-c"}');
  const review = path.join(dir, 'r.md');
  fs.writeFileSync(review, 'The hero is flat.\n');
  // the product store: what a run saved outlives it
  let stored = { version: 1, headline: 'Hero' };
  let made = 0;
  let die = true;
  // a killed run writes nothing more
  let dead = false;
  const ask = async ({ task }) => {
    if (task.startsWith('Rule on')) return { text: ruled('Redo.', false) };
    if (/"confirmed"/.test(task)) return { text: had('I have it.') };
    return { text: JSON.stringify(made > 0
      ? { settled: true, words: 'Good.' }
      : { settled: false, words: 'Still flat.' }) };
  };
  const filed = (file) => {
    const at = talksAt(file);
    return { talks: at.talks, save: () => (dead ? undefined : at.save()) };
  };
  const run = async () => {
    dead = false;
    const c = { order: { jobNumber: 'INT-c' }, orderFile, dir,
      talks: filed(path.join(dir, 'concept-talks.json')),
      reviews: [{ abs: review }],
      doc: { record: { envelope: { version: stored.version },
        body: { headline: stored.headline } } } };
    const j = made > 0 ? { approved: true } : { kind: 'review',
      directorOk: false, whole: ['The hero is flat.'] };
    await hearConcept(c, j, { job: 'INT-c' }, { jobsRoot: dir, ask,
      remake: async () => {
        made += 1;
        stored = { version: stored.version + 1, headline: `New ${made}` };
        c.doc.record = { envelope: { version: stored.version },
          body: { headline: stored.headline } };
        if (die) {
          die = false;
          dead = true;
          throw new Error('killed');
        }
      } });
    // the ordinary revision the run orders while the talk is still open
    if (!made) stored.version += 1;
  };
  for (let n = 0; n < 5; n += 1) {
    await run().catch(() => {});
    t.mock.timers.tick(3600_000);
  }
  assert.equal(die, false, 'a run stopped after the ruled concept');
  assert.equal(made, 1, 'the ruled concept is made once');
});
