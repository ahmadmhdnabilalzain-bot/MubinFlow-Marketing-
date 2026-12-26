// A ruled talk on a held fault (lib/app-look/carried.mjs).
import 'tsx';
import { clearCarried } from '../lib/app-look/carried.mjs';
import { upSeats } from '../lib/talk-seats.mjs';
import { standinSeat } from '../lib/talk-standin.mjs';
import { toTalk } from '../lib/had-testkit.mjs';
import { counted } from './calls.mjs';
import { SAME, step } from './plant.mjs';

export default async function probe() {
  const seat = counted(async (agent, task) => {
    if (/"settled":true\|false/.test(task)) {
      return '{"settled":false,"words":"The ring is still clipped."}';
    }
    return /"stands"|"confirmed"/.test(task) ? toTalk(task, 'Understood.')
      : standinSeat('Understood.')(agent, task);
  });
  const talks = [];
  // the ruled remake mends it: only the talk may hold the piece after
  let moved = false;
  const remake = counted(async () => {
    moved = true;
    return 'I moved the ring.';
  });
  await step(() => clearCarried(['the ring is clipped'], { id: 'APP-1/held/x',
    talks,
    save: () => {}, up: upSeats(seat), remake,
    look: async () => (moved ? [] : ['the ring is clipped']) }),
    undefined, SAME).catch((e) => e);
  return { third: talks[0] };
}
