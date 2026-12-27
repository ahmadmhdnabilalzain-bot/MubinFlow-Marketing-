// The module step over a "stands" one seat was silent on: a person's
// answer starts it again, its maker works once on the ruling, and the step
// goes on to its end with no row left.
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
import { owedModules } from './lib/module-waiting.mjs';
import { releaseHeld } from './lib/talk-release.mjs';

const CODE = "export default function mount() { document.title = 'x'; }";
const PLAN = { plan: {}, needsModule: [{ what: 'a lamp' }], behaviours: [] };
const WEAK = JSON.stringify({ score: 60,
  adjustments: [{ what: 'sharper', where: 'lamp', rule: 'contrast' }] });

/** One order folder; `run(yes)` is the step, its calls in `seen`. */
let silentNow = true;
const q_silent = () => silentNow;
function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mod-kept-'));
  const file = path.join(dir, 'index.html');
  fs.writeFileSync(file, '<html><body></body></html>');
  const c = loopConfig();
  const seen = [];
  const reply = (q, yes) => {
    if (lifting(q.task, 'mood')) {
      const mark = lifting(q.task, 'mood');
      return ['lift', q.task.startsWith('Below is a review you wrote')
        || !q_silent() ? mark : ''];
    }
    if (q.task.startsWith('Rule on')) {
      return ['ruling', '{"stands":true,"words":"go on with it"}'];
    }
    if (q.task.startsWith('Say whether you have')) {
      if (yes === 'stop') throw new Error('the run stopped');
      return ['have', yes ? '{"confirmed":true,"words":"I have it."}' : ''];
    }
    if (q.task.includes('"settled"')) {
      return ['confirm', '{"settled":true,"words":"Good."}'];
    }
    if (!q_silent() && q.step === 'review') {
      return ['review', JSON.stringify({ score: 95, adjustments: [],
        checked: [] })];
    }
    if (!q_silent()) {
      return ['write', JSON.stringify({ code: CODE.replace("'x'", "'y'"),
        words: 'Sharper.' })];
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


test('a held "stands", a person answers, the module goes on once',
  async () => {
    const o = order();
    assert.match((await o.run(true)).join(), /ruled .*not lifted/);
    assert.equal(o.rows().length, 1);
    silentNow = false;
    releaseHeld(o.dir, 'Sharpen it.', 'account-manager');
    assert.deepEqual(await o.run(true), []);
    assert.deepEqual(o.seen, ['write', 'confirm']);
    assert.equal(o.rows().length, 0);
    assert.deepEqual(await o.run(true), []);
    assert.deepEqual(o.seen, []);
  });

test('a second module still held keeps its look and its row', async () => {
  const o = order();
  silentNow = true;
  await o.run(true);
  const file = path.join(o.dir, 'module-talks.json');
  const [first] = JSON.parse(fs.readFileSync(file, 'utf8'));
  fs.writeFileSync(file, JSON.stringify([first,
    { ...structuredClone(first), id: 'INT-k/module/a-bell' }]));
  const [row] = o.rows();
  releaseHeld(o.dir, 'Sharpen it.', 'account-manager', row.matter);
  const kept = JSON.parse(fs.readFileSync(file, 'utf8'));
  kept[1] = { ...structuredClone(first), id: 'INT-k/module/a-bell' };
  fs.writeFileSync(file, JSON.stringify(kept));
  await assert.rejects(owedModules(file, { jobNumber: 'INT-k' },
    path.join(o.dir, 'index.html'), {}), /a-bell/);
  assert.ok(o.rows().some((r) => r.matter === 'INT-k/module/a-bell'),
    JSON.stringify(o.rows()));
});
