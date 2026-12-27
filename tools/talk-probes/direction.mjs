// Runs the real direction of the campaign (makeDirections): the creative
// director's three directions reach the writer, who confirms them.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeDirections } from '../lib/social-directions.mjs';
import { fileTalks } from '../lib/talk-seat.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { makes, seesNew, step, walking } from './plant.mjs';

const THREE = JSON.stringify({ pick: 1, options: [
  { say: 'Bread arrives before the first guest sits down', why: 'Mornings' },
  { say: 'One baker answers when an order must change', why: 'Trust' },
  { say: 'Every loaf shows the hour it left the oven', why: 'Freshness' }] });

// recorded stand-ins: the three directions, and the writer's yes or
// question; `lost` fails the writer, as a run that dies would
function run({ takes, lost },
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'direct-talk-'))) {
  const file = path.join(dir, 'talks.json');
  fs.writeFileSync(path.join(dir, 'order.json'), '{"jobNumber":"J1"}');
  let reads = 0;
  const say = async (_role, step, task) => {
    if (step === 'have') return had('I have the ruling.');
    if (step === 'rule') return ruled('Work from the first direction.');
    // the writer takes the directions on the new work only if changed
    if (step === 'confirm' && walking()) {
      return JSON.stringify(seesNew(task)
        ? { settled: true, words: 'I write inside these.' }
        : { settled: false, words: 'Which buyer moment comes first?' });
    }
    if (step !== 'read') return 'Work from the first direction.';
    if (lost) throw new Error('the writer run failed');
    return JSON.stringify(reads++ >= takes || seesNew(task)
      ? { settled: true, words: 'I write inside these.' }
      : { settled: false, words: 'Which buyer moment comes first?' });
  };
  const done = makeDirections({
    // the director words the first direction anew only when told
    ask: counted(async (a) => ({ text: THREE.replace('sits down',
      `sits down${makes(a)}`) })),
    brief: {}, say: counted(say), order: 'J1', dir, ...fileTalks(file) });
  return { done, talks: () => JSON.parse(fs.readFileSync(file, 'utf8')),
    again: () => run({ takes, lost }, dir).done };
}

export default async function probe() {
  const cut = run({ takes: 0, lost: true });
  await assert.rejects(cut.done, /writer run failed/);
  const block = talkProblems(cut.talks());
  const good = run({ takes: 1 });
  await good.done;
  const never = run({ takes: 99 });
  await step(() => never.done, undefined, never.again);
  return { block, confirmed: good.talks()[0], third: never.talks()[0] };
}
