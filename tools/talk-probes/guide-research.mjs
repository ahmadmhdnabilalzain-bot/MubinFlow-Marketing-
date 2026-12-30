// Runs the real gap filling (fillGaps): what the research seat found is
// handed to the maker, who confirms it before its own call.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fillGaps } from '../lib/action-gaps.mjs';
import { fileTalks } from '../lib/talk-seat.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { reading, step } from './plant.mjs';

const GAP = { action: 'voice-over', is: 'a voice over', why: 'no guide' };

// recorded stand-ins: the research seat's yes or no on the nearest
// guides, the maker's yes or question; `lost` fails the maker
function run({ takes, lost },
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-talk-'))) {
  const file = path.join(dir, 'talks.json');
  let reads = 0;
  const say = async (_role, step, task) => {
    // the maker's new words on a ruling, and the asker's take of them
    if (task.includes('Do what the manager ruled')) {
      return JSON.stringify({ confirmed: true,
        words: 'Moved as ruled.' });
    }
    if (task.includes('Confirm or not')) {
      return '{"settled":true,"words":"I take it."}';
    }
    if (step === 'have') return had('I have the ruling.');
    if (step === 'rule') return ruled('Use the nearest guide.');
    if (step !== 'read') return 'Use the pacing of the nearest guide.';
    if (lost) throw new Error('the maker run failed');
    return JSON.stringify(reads++ >= takes
      ? { settled: true, words: 'I write the take from these.' }
      : { settled: false, words: 'What pace suits it?' });
  };
  const done = fillGaps([GAP], { dir, say: counted(say),
    maker: 'film-editor',
    ask: reading(counted(async () => 'YES')),
    read: async () => null, ...fileTalks(file) });
  return { done, talks: () => JSON.parse(fs.readFileSync(file, 'utf8')),
    again: () => run({ takes, lost }, dir).done };
}

export default async function probe() {
  const cut = run({ takes: 0, lost: true });
  await assert.rejects(cut.done, /maker run failed/);
  const block = talkProblems(cut.talks());
  const good = run({ takes: 1 });
  assert.match((await good.done).block, /research seat answers/);
  const never = run({ takes: 99 });
  await step(() => never.done, undefined, never.again);
  return { block, confirmed: good.talks()[0], third: never.talks()[0] };
}
