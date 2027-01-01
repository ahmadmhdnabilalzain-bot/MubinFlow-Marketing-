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
import { SAME, step } from './plant.mjs';
import { onDisk } from './shelf.mjs';

const five = (lead) => [1, 2, 3, 4, 5].map((n) => ({
  headline: `Bread number ${n} of the morning`, lead,
  buttons: ['Order'], proof: 'Baked here', heroVisual: 'A warm loaf',
  layout: ['hero', 'menu'] }));

/** `takes(n)`: whether the director takes reading n of the edit. */
export async function run(takes, held = { talks: [] },
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-edit-')),
  over = () => null) {
  let readings = 0;
  let edits = 0;
  let isRuled = false;
  const ask = async ({ system, task, model }) => {
    let text = had('I have it.');
    if (system === EDIT_SYSTEM) {
      edits += 1;
      text = JSON.stringify({ concepts: five(`Fresh each day, ${edits}`)
        .map((d) => ({ ...d, narrow: true, narrowWhy: 'a list' })) });
    } else if (task.startsWith('Confirm or not.')) {
      readings += 1;
      // once ruled, what they read is their own five, put back
      const yes = isRuled || takes(readings);
      text = JSON.stringify({ settled: yes,
        words: yes ? 'taken' : 'give my lead back' });
    } else if (task.startsWith('Rule on this talk')) {
      isRuled = true;
      text = ruled('the director\'s five stand.', false);
    } else if (task.includes('THE COUNCIL')) {
      text = JSON.stringify({ concepts: five('Baked before the city') });
    }
    text = over({ system, task, text }) ?? text;
    return { text, model, costUsd: 0,
      units: { tokensIn: 0, tokensOut: 0 } };
  };
  const ctx = { job: 'INT-talk-edit', ownerJudged: true, vision: 'bread',
    leaders: '', study: '', brief: 'a bakery', council: '[]', rules: [],
    facts: {} };
  // the talks have a folder, as the real five's do: a hold files its row
  held.dir = root;
  return runWire({ ask: counted(ask), jobsRoot: root }, ctx,
    { directorLed: false, barRetries: 0 }, held);
}

export default async function probe() {
  const good = await run((n) => n > 1);
  const kept = { talks: onDisk([]) };
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-edit-'));
  const never = await step(() => run(() => false, kept, root),
    (n) => (n.ok ? '' : 'the wire is refused'), SAME);
  const block = doneProblems({ done: true, talks: good.talks.map((t) =>
    ({ ...t, state: 'answered' })) });
  return { block, confirmed: good.talks[0], third: never.talks[0] };
}
