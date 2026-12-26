// Runs the real report step of the profile study (studyReport): the
// video reader's sheets go to the analyst, who takes them in the report
// call or has the reels watched again.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { studyReport } from '../lib/study-talk.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { reading, step } from './plant.mjs';

// recorded stand-ins: the analyst's report and verdict, a sheet a watch,
// and each seat's line on a ruling; `lost` fails the second watch
function run({ takes, lost },
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'study-talk-'))) {
  let reads = 0;
  const asked = [];
  const sheets = async (why) => {
    if (why && lost) throw new Error('the reader run failed');
    asked.push(why);
    return [{ title: 'Reel 1 sheet', text: `watch ${asked.length}` }];
  };
  const claude = async ({ task }) => {
    if (task.includes('you have this ruling')) {
      return { text: had('I have the ruling.') };
    }
    if (task.includes('did not agree')) {
      return { text: ruled('Use what is kept.') };
    }
    if (task.includes('The ruling on the reel sheets')) {
      return { text: 'The report.\nSHEETS: '
        + '{"settled":true,"words":"I take it."}' };
    }
    if (!task.includes('SHEETS:')) return { text: 'Use what is kept.' };
    const settled = reads++ >= takes;
    return { text: `The report.\nSHEETS: ${JSON.stringify({ settled,
      words: settled ? 'I report from these.' : 'What is the hook?' })}` };
  };
  // the report written to a ruling was never written before: it is the
  // step going on, not a make done over
  const real = counted(claude);
  const first = reading(real);
  const done = studyReport({ dir, stills: [],
    sheets: reading(counted(sheets)),
    claude: (i) => (i.task.includes('The ruling on the reel sheets')
      ? first : real)(i),
    task: (parts) => `report on ${parts[0].text}` });
  const talks = () => JSON.parse(fs.readFileSync(
    path.join(dir, 'talks.json'), 'utf8'));
  return { done, talks, asked,
    again: () => run({ takes, lost }, dir).done };
}

export default async function probe() {
  const cut = run({ takes: 1, lost: true });
  await assert.rejects(cut.done, /reader run failed/);
  const block = talkProblems(cut.talks());
  const good = run({ takes: 1 });
  assert.equal((await good.done).text, 'The report.');
  assert.deepEqual(good.asked, [undefined, 'What is the hook?']);
  const never = run({ takes: 99 });
  assert.match((await step(() => never.done, undefined, never.again)).text,
    /## Ruling on the sheets/);
  return { block, confirmed: good.talks()[0], third: never.talks()[0] };
}
