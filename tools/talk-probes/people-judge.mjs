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
import { directDoor, lookedShots } from '../lib/social-genfilm-mend.mjs';
import { refusals } from '../lib/social-genfilm-refused.mjs';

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

const SCENE = 'A baker shapes bread at the counter.';

/** A person writes one release for each held row of `dir`. */
function release(dir) {
  const file = path.join(dir, 'held.json');
  if (!fs.existsSync(file)) return;
  const to = path.join(dir, 'people', 'releases.json');
  const had = fs.existsSync(to) ? JSON.parse(fs.readFileSync(to, 'utf8'))
    : [];
  const rows = JSON.parse(fs.readFileSync(file, 'utf8'))
    .filter((r) => r.kind === 'held').map((r) => ({ talk: r.matter,
      by: 'A. Person', on: '2026-12-30' }));
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.writeFileSync(to, JSON.stringify([...had, ...rows]));
}

/** The returned walk: the real mend step of the film road, from the first
 * take to a person's release after the ruling. Its director is the maker
 * of the next take, read at the seat. */
async function mendOn() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-mend-'));
  const ask = counted(async (c) => ({ text:
    c.task.startsWith(TALK_FORM.rule) ? ruled('Use no person.')
      : c.task.startsWith(TALK_FORM.have) ? had('I have it.')
        : JSON.stringify({ why: 'matte',
          scene: 'A baker shapes bread by the window.' }) }));
  const d = { direct: directDoor({ ask, model: 'm' }),
    looksReal: async () => ({ believed: false, change: 'the skin is waxy' }),
    talk: peopleTalks({ job: 'J-1', dir, ask }),
    refusals: refusals({ dir, id: 'f', entry: (k) => path.join(dir, k) }) };
  const file = path.join(dir, 's1.mp4');
  const shot = { id: 's1', scene: SCENE, seconds: 5,
    model: 'muse_video_2_0' };
  for (let n = 1; n <= 8; n += 1) {
    await lookedShots({ plan: { shots: [{ ...shot }] }, dir, d,
      film: { shots: [{ scene: SCENE }] }, make: async () => {
        fs.writeFileSync(file, `mended take ${n}`);
        return [{ ...shot, file }];
      } }).catch(() => release(dir));
  }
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
  if (['whole', 'two'].includes(process.env.TALK_PLANT)) await mendOn();
  // no seat is called after the ruling: a take is bought only on a person's
  // release, and the words go back to the film road in its own sentence
  if (never.said.some((x) => String(x).includes(MARK))) seen.reached += 1;
  return { block: stuck.open, confirmed: good.talk, third: never.talk };
}
