// Runs the real gap filling with a guide the check refuses: the research
// seat hears why and answers, and the maker confirms or asks again.
import 'tsx';
import { counted } from './calls.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fillGaps } from '../lib/action-gaps.mjs';
import { fileTalks } from '../lib/talk-seat.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { SAME, step } from './plant.mjs';

const GAP = { action: 'voice-over', is: 'a voice over', why: 'no guide' };

async function run(settled,
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-drop-'))) {
  const file = path.join(dir, 'talks.json');
  const say = async (_role, step, task) => {
    // the maker's new words on a ruling, and the asker's take of them
    if (task.includes('Do what the manager ruled')) {
      return JSON.stringify({ confirmed: true,
        words: 'Moved as ruled.' });
    }
    if (task.includes('Confirm or not')) {
      return '{"settled":true,"words":"I take it."}';
    }
    if (task.includes('you have this ruling')) {
      return had('I have the ruling.');
    }
    if (step === 'answer') return 'The page gave no numbers.';
    if (step === 'rule') return ruled('Use the nearest guide.');
    if (step !== 'read') return 'Use the nearest guide.';
    if (!task.startsWith('The research seat')) {
      return '{"settled":true,"words":"I work from these."}';
    }
    return JSON.stringify({ settled, words: settled ? 'I use the nearest.'
      : 'Why no numbers?' });
  };
  await fillGaps([GAP], { dir, say: counted(say), maker: 'film-editor',
    ask: counted(async (q) => (q.task.includes('one word') ? 'NO' : 'x')),
    read: async () => 'a page about voices', ...fileTalks(file) });
  return JSON.parse(fs.readFileSync(file, 'utf8'))
    .find((t) => t.channel === 'guide-dropped');
}

export default async function probe() {
  const confirmed = await run(true);
  const kept = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-drop-'));
  const third = await step(() => run(false, kept), undefined, SAME);
  return { block: talkProblems([{ ...confirmed, state: 'open' }]), confirmed,
    third };
}
