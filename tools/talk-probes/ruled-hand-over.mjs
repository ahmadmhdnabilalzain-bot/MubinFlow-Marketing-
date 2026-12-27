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
import { writerSays, writerStep } from './writer.mjs';
import { endsHeld } from './held-end.mjs';
import { released } from './shelf.mjs';

// a run stopped as the ruling's yes is asked files that ask as silence: the
// same command asks nobody, and a release (or the clock) brings it back
const TALK = 'hand-over/website-copy@1>graphic-designer';
endsHeld({ stop: { words: 'graphic-designer has not confirmed website-copy',
  rows: [{ matter: TALK, talk: true, says: 'is held' }], asks: [0, 0],
  open: 1 } }, () => released());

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
  // a website document is made again by make: its writer is asked there
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  await writerStep({ order, save: () => {}, cacheDir: dir,
    seat: counted(async (s) => (s.step === 'used-check'
      ? '{"settled":true,"words":"It is named now."}' : writerSays())) },
  'website-copy');
  return { third: order.talks[0] };
}
