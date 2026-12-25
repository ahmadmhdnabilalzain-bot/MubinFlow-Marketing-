// The director's word on an edit reaches the editor whole, and an edit that
// changes nothing is not taken as the ruling carried out. The real roads
// run; the seats are stand-ins, so nothing is paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runWire } from './lib/concept-wire.mjs';
import { takeEdit } from './lib/concept-edit-talk.mjs';
import { EDIT_SYSTEM } from './lib/edit-pass.mjs';
import { had } from './lib/had-testkit.mjs';

const five = (lead) => [1, 2, 3, 4, 5].map((n) => ({
  headline: `Bread number ${n} of the morning`, lead,
  buttons: ['Order'], proof: 'Baked here', heroVisual: 'A warm loaf',
  layout: ['hero', 'menu'] }));
const NO = 'give my lead back';

test('the editor is told the director\'s no as one sentence', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'edit-redo-'));
  const tasks = [];
  let readings = 0;
  const ask = async ({ system, task, model }) => {
    let text = had('I have it.');
    if (system === EDIT_SYSTEM) {
      tasks.push(task);
      text = JSON.stringify({ concepts: five(`Fresh, ${tasks.length}`)
        .map((d) => ({ ...d, narrow: true, narrowWhy: 'a list' })) });
    } else if (task.startsWith('Confirm or not.')) {
      readings += 1;
      text = JSON.stringify({ settled: readings > 1, words: NO });
    } else if (task.includes('THE COUNCIL')) {
      text = JSON.stringify({ concepts: five('Baked before the city') });
    }
    return { text, model, costUsd: 0,
      units: { tokensIn: 0, tokensOut: 0 } };
  };
  const ctx = { job: 'INT-redo', ownerJudged: true, vision: 'bread',
    leaders: '', study: '', brief: 'a bakery', council: '[]', rules: [],
    facts: {} };
  await runWire({ ask, jobsRoot: root }, ctx,
    { directorLed: false, barRetries: 0 }, { talks: [] });
  fs.rmSync(root, { recursive: true, force: true });
  assert.ok(tasks.slice(1).some((t) => t.includes(NO)), 'whole sentence');
});

test('an edit that changes nothing is filed as changing nothing', async () => {
  const file = { talks: [], save: async () => {} };
  let readings = 0;
  const say = async (agent, task) => {
    if (task.includes('"confirmed"')) return had('I have it.');
    readings += 1;
    return JSON.stringify({ settled: readings > 1, words: NO });
  };
  const same = five('now');
  await takeEdit('INT-redo', five('was'), same, file,
    { say, redo: async () => five('now') });
  const said = file.talks[0].turns.map((x) => x.text).join('\n');
  assert.match(said, /Nothing was changed\./);
  assert.doesNotMatch(said, /edited again/);
});
