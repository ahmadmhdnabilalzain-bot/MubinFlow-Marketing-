// Runs the real create and edit passes of the concept wire
// (concept-edit): the director reads what the editor changed and takes
// it, or never does and the seat above rules. The seats are stand-ins.
import 'tsx';
import { counted } from './calls.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runWire } from '../lib/concept-wire.mjs';
import { EDIT_SYSTEM } from '../lib/edit-pass.mjs';
import { doneProblems } from '../lib/step-loop.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { step } from './plant.mjs';

const five = (lead) => [1, 2, 3, 4, 5].map((n) => ({
  headline: `Bread number ${n} of the morning`, lead,
  buttons: ['Order'], proof: 'Baked here', heroVisual: 'A warm loaf',
  layout: ['hero', 'menu'] }));

/** `takes(n)`: whether the director takes reading n of the edit. */
async function run(takes) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-edit-'));
  let readings = 0;
  let edits = 0;
  const ask = async ({ system, task, model }) => {
    let text = had('I have it.');
    if (system === EDIT_SYSTEM) {
      edits += 1;
      text = JSON.stringify({ concepts: five(`Fresh each day, ${edits}`)
        .map((d) => ({ ...d, narrow: true, narrowWhy: 'a list' })) });
    } else if (task.startsWith('Confirm or not.')) {
      readings += 1;
      text = JSON.stringify({ settled: takes(readings),
        words: takes(readings) ? 'taken' : 'give my lead back' });
    } else if (task.startsWith('Rule on this talk')) {
      text = ruled('the director\'s five stand.', false);
    } else if (task.includes('THE COUNCIL')) {
      text = JSON.stringify({ concepts: five('Baked before the city') });
    }
    return { text, model, costUsd: 0,
      units: { tokensIn: 0, tokensOut: 0 } };
  };
  const ctx = { job: 'INT-talk-edit', ownerJudged: true, vision: 'bread',
    leaders: '', study: '', brief: 'a bakery', council: '[]', rules: [],
    facts: {} };
  try {
    return await runWire({ ask: counted(ask), jobsRoot: root }, ctx,
      { directorLed: false, barRetries: 0 }, { talks: [] });
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
}

export default async function probe() {
  const good = await run((n) => n > 1);
  const never = await step(() => run(() => false), (n) => doneProblems({
    done: true,
    orderFileVersion: 1, points: [], talks: n.talks }).join('; '));
  const block = doneProblems({ done: true, talks: good.talks.map((t) =>
    ({ ...t, state: 'answered' })) });
  return { block, confirmed: good.talks[0], third: never.talks[0] };
}
