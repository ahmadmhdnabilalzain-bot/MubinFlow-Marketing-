// A document made on the tools road holds the order until each reader
// has confirmed the version it was handed, in its own words.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { handOverProblems, handOvers, runHandOvers }
  from './lib/hand-over.mjs';
import { later } from './lib/hand-over-later-testkit.mjs';
import { orderTalkProblems } from './lib/talk-gate.mjs';
import { useSpawn } from './lib/claude-spawn.mjs';
import { fakeCommand } from './lib/open-talk-testkit.mjs';
import { standInBar } from './lib/sector-bar-standin.mjs';
import { jobDir, readUsage } from './lib/usage.mjs';
import { directorSignOff } from './lib/visual-flow-records.mjs';

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hand-'));
  fs.writeFileSync(path.join(dir, 'copy.md'), 'The hero line.');
  const file = path.join(dir, 'order.json');
  const made = { artifact: 'website-copy', role: 'copywriter', round: 1,
    files: ['copy.md'] };
  fs.writeFileSync(file, JSON.stringify({ records: [
    { ...made, kind: 'make' },
    { artifact: 'website-design', role: 'graphic-designer', kind: 'make' },
    directorSignOff({}, { ...made, role: 'creative-director' },
      { version: 2, model: 'stand-in' })] }));
  return { file, order: () => JSON.parse(fs.readFileSync(file, 'utf8')) };
}
const usable = (c) => JSON.stringify({ 'website-copy':
  { usable: true, words: 'Received and usable.' } });

test('each reader holds the order until it confirms', async () => {
  const w = world();
  const readers = handOvers(w.order()).map((h) => h.reader);
  assert.deepEqual(readers, ['graphic-designer'], 'only who used it');
  assert.equal(handOverProblems(w.order()).length, readers.length);
  assert.match(orderTalkProblems(w.order())[0], /has not confirmed/);
  const calls = [];
  const open = await runHandOvers(w.file, { 'job-number': 'INT-h' },
    { ask: async (o) => { calls.push(o); return { text: usable() }; } });
  assert.deepEqual(open, []);
  assert.equal(calls.length, readers.length, 'one call a reader');
  assert.ok(calls.every((c) => c.channel === 'hand-over'));
  assert.deepEqual(orderTalkProblems(w.order()), []);
});

test('a question goes to the maker and the reader confirms after',
  async () => {
    const w = world();
    let asked = 0;
    const ask = async (o) => {
      if (o.task.includes('Answer the open question')) {
        return { text: 'It is for phones.' };
      }
      asked += 1;
      return { text: JSON.stringify({ 'website-copy': { usable: asked > 1,
        words: asked > 1 ? 'Usable now.' : 'Which screen?' } }) };
    };
    await runHandOvers(w.file, { 'job-number': 'INT-h' }, { ask });
    const [t] = w.order().talks;
    assert.equal(t.state, 'confirmed');
    assert.equal(t.turns.some((x) => x.text === 'It is for phones.'), true);
  });

test('a lost run leaves the order held, and is taken up', async () => {
  const w = world();
  await assert.rejects(runHandOvers(w.file, {},
    { ask: async () => { throw new Error('lost run'); } }), /lost run/);
  assert.ok(handOverProblems(w.order()).length > 0);
  // asked again at its time, not at once
  await runHandOvers(w.file, {}, { ask: async () => assert.fail('early') });
  later(w.file, 11);
  assert.deepEqual(await runHandOvers(w.file, {},
    { ask: async () => ({ text: usable() }) }), []);
});

test('a new version is a new hand-over', async () => {
  const w = world();
  await runHandOvers(w.file, {},
    { ask: async () => ({ text: usable() }) });
  const o = w.order();
  o.records.at(-1).version = 3;
  assert.ok(handOverProblems(o).length > 0);
});

test('a website order goes past the sector bar on the real door',
  async () => {
    const w = world();
    fs.writeFileSync(w.file, JSON.stringify({ ...w.order(),
      services: ['website'], sector: 'software' }));
    const seen = [];
    useSpawn(fakeCommand((c) => usable() + standInBar(c.system + c.task), seen,
      'reader'));
    try {
      assert.deepEqual(await runHandOvers(w.file, { 'job-number': 'INT-w',
        'jobs-root': path.dirname(w.file) }), []);
    } finally { useSpawn(null); }
    assert.equal(seen.length, 1);
    assert.ok(standInBar(seen[0].system + seen[0].task), 'the bar was told');
    const [line] = readUsage(jobDir(path.dirname(w.file), 'INT-w'))
      .filter((l) => l.outcome === 'ok');
    assert.equal(line.service, 'website');
    assert.deepEqual(orderTalkProblems(w.order()), []);
  });
