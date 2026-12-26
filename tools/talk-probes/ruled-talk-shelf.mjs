// A ruled judges' talk: the live seats of lib/talk-shelf.mjs on its shelf.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judgeSeats, talkShelf } from '../lib/talk-shelf.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { counted } from './calls.mjs';
import { DONE, makes, step, walking }
  from './plant.mjs';
import { talkProblems } from '../lib/talks.mjs';

export default async function probe() {
  const { marketingTalkJudged } = await import(
    '../../packages/engine/src/marketing/talk-verdict.ts');
  const shelf = talkShelf(fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-')));
  // what the maker says it made of the ruling: its mended piece's words
  let made = 'I moved it.';
  const ask = counted(async (role, task) => {
    if (task.includes('"takes"')) {
      made = `I cut it.${makes(task)}`;
      return JSON.stringify({ takes: true, words: made });
    }
    return task.includes('"confirmed"') ? had('I have it.')
      : ruled('Cut the second panel.');
  });
  const seats = judgeSeats({ job: 'INT-x', ask });
  let third;
  // each run is later than the one before, past the wait for a silent side
  let runs = 0;
  const at = (n) => `2026-01-0${n}T00:${String(11 * runs++)
    .padStart(2, '0')}:00Z`;
  // `passed`: the judge reads the ruled work and has no fault left; a
  // repeated no would be a new matter, not the held one
  const judge = (n, passed) => marketingTalkJudged(shelf, { id: 'f1',
    client: 'c', channel: 'floor-judge', opener: 'creative-director',
    answerer: 'web-developer', at: at(n),
    open: passed ? null : 'Still crowded.',
    words: passed ? 'Clear now.' : 'Still crowded.',
    // a new version comes with its maker's words, as the floor sends it
    mended: n > 5 ? made
      : n > 1 && !passed ? 'I moved it.' : undefined }, seats);
  for (let n = 1; n <= 4; n += 1) third = await judge(n);
  await step(() => third, (t) => talkProblems([t]).join('; '),
    () => judge(4, true));
  // on the walk the judge next reads the mended work and has a fault
  // unless it carries the change; else the next judging moves the maker
  if (walking()) return { third: await judge(6, made.includes(DONE)) };
  await judge(5);
  return { third };
}
