// A ruled talk on a repaired passage (tools/site-field-repair.mjs).
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { repairField } from '../site-field-repair.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { counted } from './calls.mjs';
import { AR } from '../lib/site-testkit.mjs';
import { passesNew, SAME, step } from './plant.mjs';

const from = { en: '## Old\n\nThe screens show a calendar.',
  ar: `## ${AR}\n\n${AR}.` };
const good = { en: `## Who plans\n\n${'word '.repeat(25).trim()}`,
  ar: `## ${AR}\n\n${AR} ${AR}.` };
const PAGES = { envelope: {}, body: { pages: [{ english: from.en,
  arabic: from.ar }] } };

const notSettled = (task) => JSON.stringify({ verdicts: JSON
  .parse(task.slice(task.indexOf('['), task.lastIndexOf(']') + 1))
  .map(({ id }) => ({ id, settled: passesNew(),
    words: passesNew() ? 'It says it.' : 'Nothing new.' })) });

export default async function probe() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-repair-'));
  const file = path.join(dir, 'order.json');
  const copy = path.join(dir, 'website-copy.json');
  fs.writeFileSync(copy, JSON.stringify(PAGES));
  fs.writeFileSync(file, JSON.stringify({ records: [{
    artifact: 'website-copy', files: [copy] }] }));
  const seat = counted(async ({ task, system = '' }) => {
    const t = `${system}${task}`;
    if (/"confirmed"/.test(t)) return had('I have it.');
    if (/"stands"/.test(t)) return ruled('Say what the buyer gets.');
    return /"verdicts"/.test(t) ? notSettled(task)
      : JSON.stringify({ ...good, words: 'I wrote the passage.',
        ...(passesNew() && { en: `${good.en} now` }) });
  });
  await step(() => repairField(file, { name: 'x',
    why: 'say what the buyer gets', from,
    never: ['screen'], by: 'gulf-reader', said: 'mend it' },
  // the order is read from disk each run, as the command does
  { ctx: { order: JSON.parse(fs.readFileSync(file, 'utf8')),
    jobNumber: 'J-1', seat,
    cacheDir: path.join(dir, 'cache') },
    gate: async () => ({ approved: true, models: ['claude-x'] }) }),
    undefined, SAME).catch((e) => e);
  return { third: JSON.parse(fs.readFileSync(file, 'utf8')).talks?.[0] };
}
