// A ruled talk on a held fault (lib/app-look/carried.mjs), with the talks
// and the held row on file, as the judging keeps them.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { clearCarried } from '../lib/app-look/carried.mjs';
import { upSeats } from '../lib/talk-seats.mjs';
import { standinSeat } from '../lib/talk-standin.mjs';
import { talksAt } from '../lib/talks.mjs';
import { toTalk } from '../lib/had-testkit.mjs';
import { counted } from './calls.mjs';
import { SAME, step } from './plant.mjs';

export default async function probe() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'carried-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{"jobNumber":"APP-1"}');
  const talkFile = path.join(dir, 'docs', 'talks.json');
  let moved = false;
  let ruledOn = false;
  // the director is content once ruled: only the talk may hold after that
  const seat = counted(async (agent, task) => {
    if (/"settled":true\|false/.test(task)) {
      return JSON.stringify(ruledOn ? { settled: true, words: 'It is clear.' }
        : { settled: false, words: 'The ring is still clipped.' });
    }
    if (/"stands"/.test(task)) ruledOn = true;
    return /"stands"|"confirmed"/.test(task) ? toTalk(task, 'Understood.')
      : standinSeat('Understood.')(agent, task);
  });
  // the ruled remake mends it
  const remake = counted(async () => {
    // under `same` the maker changes nothing, the page included
    moved = process.env.TALK_PLANT !== 'same';
    return 'I moved the ring.';
  });
  const run = () => {
    const store = talksAt(talkFile);
    return clearCarried(['the ring is clipped'], { id: 'APP-1/held/x',
      talks: store.talks, save: store.save, up: upSeats(seat), remake,
      row: { file, order: 'APP-1' },
      look: async () => (moved ? [] : ['the ring is clipped']) });
  };
  await step(run, undefined, SAME).catch((e) => e);
  return { third: talksAt(talkFile).talks[0] };
}
