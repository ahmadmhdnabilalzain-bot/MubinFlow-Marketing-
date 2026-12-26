// After "does not stand" the record's writer reworks it in the run; it
// goes on only changed and taken by the one who asked (LEDGER 5dp).
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { openingReceipt } from './lib/opening-receipt.mjs';

const OLD = 'The study.';
const NEW = 'The study, with the first screen named.';

/** The studies step's own call. `again`: the director's rework. */
async function studies({ again = NEW, taken = true } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-rework-'));
  const file = path.join(root, 'order.json');
  fs.writeFileSync(file, '{}');
  const reworks = [];
  const asked = [];
  const order = [];
  const seat = (task) => {
    if (task.includes('cannot stay as it is')) {
      reworks.push(task);
      order.push('make');
      return again;
    }
    if (task.includes('Confirm or not')) {
      asked.push(task);
      return JSON.stringify({ settled: taken, words: 'My answer.' });
    }
    if (task.includes('"stands"')) {
      order.push('ruling');
      return ruled('Name the screen.', false);
    }
    if (task.includes('"confirmed"')) return had('I have it.');
    if (task.includes('"settled"')) {
      return '{"settled":false,"words":"Which screen is first?"}';
    }
    return 'As before.';
  };
  const got = await openingReceipt({ file, order: {}, jobNumber: 'J1' },
    { jobsRoot: root, ask: async (c) => ({ text: seat(c.task),
      costUsd: 0 }) }, { actions: ['website:build'], material: OLD });
  return { got, reworks, asked, order };
}

test('studies choice: the director reworks, the developer takes it',
  async () => {
    const { got, reworks, asked } = await studies();
    assert.equal(got.refusal, undefined, got.refusal?.message);
    assert.ok(reworks[0].includes(OLD), 'not given its own record');
    assert.match(reworks[0], /Name the screen\./);
    assert.match(reworks[0], /Which screen is first\?/);
    assert.match(asked[0], /first screen named/);
    assert.match(got.note, /first screen named/);
  });

test('studies choice: the same record again holds, no one asked',
  async () => {
    for (const again of [OLD, ' The   study.\u200B ', '']) {
      const { got, asked } = await studies({ again });
      assert.match(got.refusal.message, /not acted on/);
      assert.equal(asked.length, 0);
    }
  });

test('studies choice: a rework the developer does not take holds',
  async () => {
    const { got, order } = await studies({ taken: false });
    assert.match(got.refusal.message, /not acted on|did not take/);
    // two makes, and a third only after the manager is called again
    assert.deepEqual(order, ['ruling', 'make', 'make', 'ruling', 'make']);
    assert.doesNotMatch(got.note ?? '', /first screen named/);
  });
