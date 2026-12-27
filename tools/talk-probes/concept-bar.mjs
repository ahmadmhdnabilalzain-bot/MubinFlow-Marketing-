// Runs the real concept wire against a stand-in blind judge that ranks
// our five below the fresh set (concept-bar): the maker answers, and the
// judge lifts its narrowing or never does and the seat above rules.
import 'tsx';
import { counted } from './calls.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runWire } from '../lib/concept-wire.mjs';
import { JUDGE_SYSTEM } from '../lib/bar-judge.mjs';
import { EDIT_SYSTEM } from '../lib/edit-pass.mjs';
import { doneProblems } from '../lib/step-loop.mjs';
import { ALIKE, had, lifting } from '../lib/had-testkit.mjs';
import { SAME, step } from './plant.mjs';
import { onDisk } from './shelf.mjs';

const five = [1, 2, 3, 4, 5].map((n) => ({
  headline: `Bread number ${n} of the morning`, lead: 'Fresh each day',
  buttons: ['Order'], proof: 'Baked here', heroVisual: 'A warm loaf',
  layout: ['hero', 'menu'] }));
const fresh = [1, 2, 3, 4, 5].map((n) => `${n}. Loaf ${n}`).join('\n\n');

/** The fresh set ranked first, whatever its blind label. */
function ranking(task) {
  const sets = task.split(/^## Set /m).slice(1).map((s) => ({
    label: s[0], ours: s.includes('Bread number') }));
  sets.sort((a, b) => a.ours - b.ours);
  return JSON.stringify({ setRanks: sets.map((s) => s.label),
    conceptRanks: sets.flatMap((s) => [1, 2, 3, 4, 5]
      .map((n) => `${s.label}${n}`)),
    reasons: Object.fromEntries(sets.map((s) => [s.label,
      s.ours ? 'the five look alike' : 'sharper'])) });
}

export async function run({ lifts, stands = true, over = () => null,
  held = { talks: [] },
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-bar-')) }) {
  const ask = async ({ system, task, model }) => {
    let text = had('I have it.');
    if (task.startsWith('Confirm or not.')) {
      // the judge takes the concepts narrowed on the ruling
      const ok = lifts || task.includes(', narrowed');
      text = JSON.stringify({ settled: ok,
        words: ok ? 'taken' : 'they still look alike' });
    } else if (task.startsWith('Rule on this talk')) {
      text = JSON.stringify({ stands, words: 'decided by the manager' });
    } else if (system === JUDGE_SYSTEM
      && task.startsWith("The client's site")) {
      text = ranking(task);
    } else if (system === EDIT_SYSTEM) {
      text = JSON.stringify({ concepts: five });
    } else if (task.startsWith('The manager ruled that these')) {
      // told the ruling, the maker narrows each one: new work
      text = JSON.stringify({ concepts: five.map((c) => ({ ...c,
        headline: `${c.headline}, narrowed` })) });
    } else if (task.includes('blind judge holds')) {
      text = 'The writer answers: each has its own scene.';
    } else if (task.includes('THE COUNCIL')) {
      text = JSON.stringify({ concepts: five });
    } else if (!task.includes('--- the ruling ---')) {
      text = fresh;
    }
    text = lifting(task, ALIKE) ?? over({ system, task }) ?? text;
    return { text, model, costUsd: 0,
      units: { tokensIn: 0, tokensOut: 0 } };
  };
  const ctx = { job: 'INT-talk-bar', ownerJudged: false,
    directorLed: false, vision: 'bread', leaders: '', study: '',
    brief: 'a bakery', council: '[]', rules: [], facts: {},
    keep: path.join(root, 'bar-kept'),
    siteUrl: 'https://example.test', siteText: 'We bake.' };
  // the owner's judging hold, lifted for this stand-in run only
  const was = process.env.MF_JUDGING_HOLD_FILE;
  process.env.MF_JUDGING_HOLD_FILE = path.join(root, 'hold.json');
  fs.writeFileSync(process.env.MF_JUDGING_HOLD_FILE,
    JSON.stringify({ held: false, needs: [] }));
  // the talks have a folder, as the real five's do: a hold files its row
  held.dir = root;
  try {
    return await runWire({ ask: counted(ask), jobsRoot: root,
      ensure: async () => {} }, ctx,
    { directorLed: false, barRetries: 0 }, held);
  } finally {
    if (was === undefined) delete process.env.MF_JUDGING_HOLD_FILE;
    else process.env.MF_JUDGING_HOLD_FILE = was;
  }
}

export default async function probe() {
  const good = await run({ lifts: true });
  const kept = { lifts: false, held: { talks: onDisk([]) },
    root: fs.mkdtempSync(path.join(os.tmpdir(), 'talk-bar-')) };
  const never = await step(() => run(kept),
    (n) => (n.ok ? '' : 'the wire is refused'), SAME);
  const block = doneProblems({ done: true, talks: good.talks.map((t) =>
    ({ ...t, state: 'answered' })) });
  return { block, confirmed: good.talks[0], third: never.talks[0] };
}
