// The module step run again over a talk on file: nothing is written or
// reviewed again, a seat that owes its word is asked that alone, and a
// talk already settled is not opened anew.
import { lifting } from './lib/had-testkit.mjs';
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { openRows } from './lib/held-rows.mjs';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { checkWithModules } from './lib/own-module-step.mjs';
import { releaseHeld } from './lib/talk-release.mjs';

const CODE = "export default function mount() { document.title = 'x'; }";
const PLAN = { plan: {}, needsModule: [{ what: 'a lamp' }], behaviours: [] };
const WEAK = JSON.stringify({ score: 60,
  adjustments: [{ what: 'sharper', where: 'lamp', rule: 'contrast' }] });

/** One order folder; `run(yes)` is the step, its calls in `seen`. */
function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mod-kept-'));
  const file = path.join(dir, 'index.html');
  fs.writeFileSync(file, '<html><body></body></html>');
  const c = loopConfig();
  const seen = [];
  const reply = (q, yes) => {
    if (lifting(q.task)) return ['lift', lifting(q.task)];
    if (q.task.startsWith('Rule on')) {
      return ['ruling', '{"stands":true,"words":"go on with it"}'];
    }
    if (q.task.startsWith('Say whether you have')) {
      if (yes === 'stop') throw new Error('the run stopped');
      return ['have', yes ? '{"confirmed":true,"words":"I have it."}' : ''];
    }
    return q.step === 'review' ? ['review', WEAK]
      : ['write', JSON.stringify({ code: CODE, words: 'Changed.' })];
  };
  const run = async (yes) => {
    seen.length = 0;
    return checkWithModules({ jobNumber: 'INT-k', order: {} }, {
      catalogueRoot: dir, jobsRoot: dir, interact: async () => [],
      loop: { ...c, reviewHold: { ...c.reviewHold, held: false, lifts: [] } },
      ask: async (q) => {
        const [kind, text] = reply(q, yes);
        // the two seats of a "stands" are no step of the module
        if (kind !== 'lift') seen.push(kind);
        return { text, costUsd: 0 };
      } }, PLAN, file, dir);
  };
  const rows = () => openRows(path.join(dir, 'order.json'), 'INT-k');
  return { dir, run, seen, rows };
}

const kinds = (seen) => [...new Set(seen)];

test('a held module talk asks and writes nothing when run again',
  async () => {
    const o = order();
    assert.match((await o.run(false)).join(), /not confirmed/);
    assert.equal(o.rows().length, 1);
    assert.match((await o.run(true)).join(), /not confirmed/);
    assert.deepEqual(o.seen, []);
  });

test('released, only the missing word is asked, and the module goes on',
  async () => {
    const o = order();
    await o.run(false);
    releaseHeld(o.dir, 'The answer has come.', 'account-manager');
    assert.deepEqual(await o.run(true), []);
    assert.deepEqual(kinds(o.seen), ['have']);
    assert.equal(o.rows().length, 0);
    // the third run over the same need buys nothing
    assert.deepEqual(await o.run(true), []);
    assert.deepEqual(o.seen, []);
  });

test('a run stopped at the yes goes on without a second talk', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const o = order();
  await assert.rejects(o.run('stop'), /the run stopped/);
  // the lost call is on file: its seat is asked again at its time
  t.mock.timers.tick(11 * 60_000);
  assert.deepEqual(await o.run(true), []);
  assert.deepEqual(kinds(o.seen), ['have']);
  const talks = JSON.parse(fs.readFileSync(path.join(o.dir,
    'module-talks.json'), 'utf8'));
  assert.equal(talks.length, 1);
});
