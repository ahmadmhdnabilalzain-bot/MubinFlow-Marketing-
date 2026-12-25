// A ruled hand-over (lib/hand-over.mjs): the reader is never content.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runHandOvers } from '../lib/hand-over.mjs';
import { directorSignOff } from '../lib/visual-flow-records.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { counted } from './calls.mjs';
import { SAME, step } from './plant.mjs';

export default async function probe() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-hand-'));
  fs.writeFileSync(path.join(dir, 'copy.md'), 'The hero line.');
  const file = path.join(dir, 'order.json');
  const made = { artifact: 'website-copy', role: 'copywriter', round: 1,
    files: ['copy.md'] };
  fs.writeFileSync(file, JSON.stringify({ records: [
    { ...made, kind: 'make' },
    { artifact: 'website-design', role: 'graphic-designer', kind: 'make' },
    directorSignOff({}, { ...made, role: 'creative-director' },
      { version: 1, model: 'stand-in' })] }));
  const ask = counted(async (q) => {
    if (q.task.includes('Do what the manager ruled')) {
      return { text: JSON.stringify({ confirmed: true,
        words: 'Moved as ruled.' }) };
    }
    if (q.task.includes('Confirm or not')) {
      return { text: '{"settled":true,"words":"I take it."}' };
    }
    if (q.task.includes('Rule on it')) return { text: ruled('Name it.') };
    if (q.task.includes('"confirmed"')) return { text: had('I have it.') };
    if (q.task.includes('Answer the open')) return { text: 'For phones.' };
    return { text: JSON.stringify({ 'website-copy': { usable: false,
      words: 'Which screen?' } }) };
  });
  await step(() => runHandOvers(file, {}, { ask }),
    (got) => [got].flat().join('; '), SAME).catch((e) => e);
  return { third: JSON.parse(fs.readFileSync(file, 'utf8')).talks[0] };
}
