// Work mended on a ruling, on a road that compares it with what was ruled
// on (talk-baseline), is read after a killed run, never asked for again.
// Driven on the fact sheet's talk.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { atHome } from './lib/talk-home.mjs';
import { sheetTalk } from './lib/document-sheet-talk.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

// `spent`: the first try on the ruling changes nothing
for (const spent of [false, true]) {
  test(`a ruled sheet is not mended again${spent ? ', last try used' : ''}`,
    (t) => road(t, spent));
}

async function road(t, spent) {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  // what a run saved outlives it
  let stored = { talks: [], sheet: ['a'] };
  let isRuled = false;
  let waste = spent;
  let die = true;
  let dead = false;
  let mends = 0;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-mend-'));
  fs.writeFileSync(path.join(dir, 'order.json'), '{"jobNumber":"INT-s"}');
  const run = async () => {
    dead = false;
    const held = structuredClone(stored);
    atHome(held.talks, { file: path.join(dir, 'order.json'), job: 'INT-s' });
    held.save = async () => {
      if (dead) return;
      const { save: _, ...kept } = held;
      stored = structuredClone(kept);
      if (die && held.sheet.includes('b')) {
        die = false;
        dead = true;
        throw new Error('killed');
      }
    };
    return sheetTalk(held, 's/1', 'the file', {
      keep: (x) => x,
      ask: async (q) => {
        if (`${q.system} ${q.task}`.includes('Rule on this talk')) {
          isRuled = true;
          return { text: ruled('Put b in.', false) };
        }
        return { text: had('I have it.') };
      },
      mend: async (sheet) => {
        if (!isRuled) return sheet;
        mends += 1;
        if (waste) {
          waste = false;
          return sheet;
        }
        return [...sheet, 'b'];
      },
      check: async (sheet) => {
        const lost = sheet.includes('b') ? [] : ['b'];
        return { lost, wrong: [],
          said: JSON.stringify({ lost, wrong: [] }) };
      },
    });
  };
  let last;
  for (let n = 0; n < 7; n += 1) {
    last = await run().catch((e) => e);
    t.mock.timers.tick(3600_000);
  }
  assert.equal(die, false, 'a run stopped after the ruled sheet');
  assert.equal(mends, spent ? 2 : 1, 'the ruled sheet is mended once');
  assert.deepEqual(last, ['a', 'b'], last.message);
}
