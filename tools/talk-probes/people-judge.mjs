// Runs the real film road of the people judge (people-judge): the viewer
// and the judge seat are stand-ins, each new take is a new file.
import 'tsx';
import { counted } from './calls.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { TALK_FORM } from '../lib/gen-loop-talk.mjs';
import { peopleTalks, storeOf } from '../lib/people-talk.mjs';
import { looksRealDoor, shotsLookMade }
  from '../lib/social-genfilm-people.mjs';
import { FORM } from '../lib/talk-say.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { makes, reading, step } from './plant.mjs';

/** The change each folder's maker was told of; the takes after carry it. */
const owed = new Map();

/** `real(n)`: whether the judge believes take n. */
async function run(real, takes, kept, from = 1) {
  const dir = kept ?? fs.mkdtempSync(path.join(os.tmpdir(), 'talk-people-'));
  let take = 0;
  // the take in hand carries the change only where the road handed the
  // ruling to whoever makes it, and the judge believes that take
  let changed = '';
  const ask = counted(async (c) => {
    if (c.task.startsWith(TALK_FORM.rule)) return {
      text: ruled('Use no person.') };
    if (c.task.startsWith(TALK_FORM.have)) return { text: had('I have it.') };
    if (c.task.startsWith(FORM.confirm)) {
      return { text: '{"settled":true,"words":"This take is real."}' };
    }
    return { text: JSON.stringify({ believed: real(take) || Boolean(changed),
      change: 'the skin is waxy' }) };
  });
  const watch = reading(counted(async () => ({ youngest: 40,
    seen: ['a baker at work'] })));
  const d = { looksReal: looksRealDoor({ watch, ask: reading(ask),
    model: 'stand-in' }),
    talk: peopleTalks({ job: 'J-1', dir, ask }) };
  const file = path.join(dir, 's1.mp4');
  const said = [];
  // a folder of our own goes when the probe is done with it
  const mine = !kept;
  try {
    for (take = from; take <= takes; take += 1) {
      changed = owed.get(dir) ?? makes(said);
      if (changed) owed.set(dir, changed);
      fs.writeFileSync(file, `take ${take}${changed}`);
      // the film road names each shot's talk before the look
      said.push(await shotsLookMade([{ id: 's1', file, seconds: 5,
        talk: 'film s1' }], d));
    }
    return { talk: storeOf(dir).talks[0], said, open: d.talk.problems(
      ['film s1']) };
  } finally { if (mine) fs.rmSync(dir, { recursive: true, force: true }); }
}

export default async function probe() {
  const good = await run((n) => n > 1, 2);
  const stuck = await run(() => false, 1);
  const kept = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-people-'));
  // once more: the last take judged again, as it is on disk
  const never = await step(() => run(() => false, 4, kept),
    (r) => r.open.join('; '), () => run(() => false, 4, kept, 4));
  return { block: stuck.open, confirmed: good.talk, third: never.talk };
}
