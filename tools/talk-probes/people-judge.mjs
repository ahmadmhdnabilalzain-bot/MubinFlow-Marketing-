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
import { had, ruled, tasteCase }
  from '../lib/had-testkit.mjs';
import { makes, reading, seesNew, step, MARK, seen }
  from './plant.mjs';

/** `real(n)`: whether the judge believes take n. */
async function run(real, takes, kept, from = 1) {
  const dir = kept ?? fs.mkdtempSync(path.join(os.tmpdir(), 'talk-people-'));
  let take = 0;
  const ask = counted(async (c) => {
    if (c.task.startsWith(TALK_FORM.rule)) return {
      text: ruled('Use no person.') };
    if (c.task.startsWith(TALK_FORM.have)) return { text: had('I have it.') };
    if (c.task.startsWith(FORM.confirm)) {
      return { text: '{"settled":true,"words":"This take is real."}' };
    }
    return { text: JSON.stringify({ believed: real(take) || seesNew(c.task),
      change: 'the skin is waxy' }) };
  });
  // the viewer says what is in the file: the judge reads its words
  const watch = reading(counted(async (at) => ({ youngest: 40,
    seen: ['a baker at work', fs.readFileSync(at, 'utf8')] })));
  const look = looksRealDoor({ watch, ask: reading(ask), model: 'stand-in' });
  // the film's look is for an unreal person only, which nothing lifts; the
  // walk needs the picture judge's no of taste on the same road
  const taste = async () => ({ believed: real(take), taste: true,
    change: 'the light is flat', words: 'the light is flat' });
  const d = { looksReal: tasteCase() ? taste : look,
    talk: peopleTalks({ job: 'J-1', dir, ask }) };
  const file = path.join(dir, 's1.mp4');
  const said = [];
  // a folder of our own goes when the probe is done with it
  const mine = !kept;
  try {
    for (take = from; take <= takes; take += 1) {
      // the next take is made from what the last reading handed back; a
      // run that starts on a filed take judges it as it is on disk
      if (take > from || from === 1 || !fs.existsSync(file)) {
        fs.writeFileSync(file, `take ${take}${makes(said)}`);
      }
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
  // where the hold is lifted later, one new take is made and believed
  const lifted = /^(late|quiet|stop|twice)/
    .test(process.env.TALK_PLANT ?? '');
  const mended = () => {
    fs.rmSync(path.join(kept, 's1.mp4'), { force: true });
    return run(() => true, 5, kept, 5);
  };
  const never = await step(() => run(() => false, 4, kept),
    (r) => r.open.join('; '),
    lifted ? mended : () => run(() => false, 4, kept, 4));
  // no seat is called after the ruling: a take is bought only on a person's
  // release, and the words go back to the film road in its own sentence
  if (never.said.some((x) => String(x).includes(MARK))) seen.reached += 1;
  return { block: stuck.open, confirmed: good.talk, third: never.talk };
}
