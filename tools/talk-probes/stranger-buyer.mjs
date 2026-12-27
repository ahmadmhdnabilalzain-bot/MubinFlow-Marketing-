// Runs the real judging of a piece's words (designed): the buyer reads,
// the writer mends, until the reader takes a version.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judgingDoors } from '../lib/social-order-judge.mjs';
import { fileTalks } from '../lib/talk-seat.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { makes, reading as looking, seesNew, step, walking }
  from './plant.mjs';

const BRIEF = { business: 'Kestrel Bakery', offer: 'Bread for cafes',
  languages: ['en'], positioning: { buyer: { say: 'A cafe owner' },
    today: [{ say: 'Bread arrives late' }], cost: [{ say: 'Lost covers' }],
    difference: [{ say: 'Loaves are at your door by six' }] } };
const PIECE = { kind: 'post', day: '2027-01-05', platform: 'instagram',
  picture: 'a baker hands a warm loaf to a cafe owner at dawn',
  caption: { en: 'Loaves are at your door by six.' },
  campaign: { idea: 'Bread before the first cup',
    difference: 'Loaves are at your door by six',
    opens: { who: 'buyer', at: 'the cafe door' },
    scene: { moment: 'a warm loaf changes hands', who: 'a cafe owner',
      trouble: 'the first guests find no bread' },
    question: 'Will it be here tomorrow?', buyer: 'A cafe owner',
    today: 'Bread arrives late',
    things: [{ thing: 'loaf', why: 'it is what they sell' }] } };
const reading = (ok) => ({ myBusiness: true, clearInThree: true,
  coverShows: true, offerClear: true, wantsMore: true, stronger: ok,
  memorable: true, drama: false, standIns: [], repeats: [], silly: [],
  offered: 'Bread by six', differs: 'It is on time' });

// recorded stand-ins: the buyer's answer, a mend of the writer, one line
// for a ruling; `lost` fails the writer, as a run that dies would
async function run({ takes, lost },
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reader-talk-'))) {
  const talksOf = () => fileTalks(path.join(dir, 'talks.json'));
  let reads = 0;
  const writer = async (...given) => {
    const [, was] = given;
    if (lost) throw new Error('the writer run failed');
    return { ...was, caption: { en: `${was.caption.en} ${
      makes(given).trim()}` } };
  };
  // the director says yes only to a version with no fault listed
  const verdict = (task) => {
    const clean = JSON.parse(String(task).slice(String(task)
      .lastIndexOf('\n\n') + 2)).faults.length === 0;
    return JSON.stringify({ confirmed: clean, words: clean
      ? 'I take this version.' : 'The buyer still does not take it.' });
  };
  const { designed } = judgingDoors({ dir: () => dir, jobOf: () => 'J-1',
    talksOf,
    sidecar: () => path.join(dir, 'none.json'), filed: () => {},
    briefOf: async () => BRIEF, brandFor: async () => ({}),
    buyer: looking(counted(async (...a) => reading(reads++ >= takes
      || seesNew(a)))),
    resume: async (_c, _o, _k, _asked, make) => make(),
    refusedIdeas: () => [], gated: async (_c, _o, w) => w,
    setOfPiece: async () => ({ opening: false, used: [], things: [],
      passed: [] }),
    door: async (_s, _r, _c, _o, fn) => fn(),
    agents: { repair: counted(writer), revise: counted(writer) },
    talkSay: () => counted(async (_role, step, task) => {
      if (step === 'read') return verdict(task);
      // the director takes the new version only where it carries the change
      if (step === 'confirm' && walking()) {
        return JSON.stringify(seesNew(task)
        ? { settled: true, words: 'The new work does it.' }
        : { settled: false, words: 'It is as it was.' });
      }
      return step === 'have' ? had('I have the ruling.')
        : ruled('The second version goes.');
    }) });
  const done = designed('c', 'o', PIECE, '', 'p1', '', true);
  return { done, talks: () => talksOf().talks,
    again: async () => (await run({ takes, lost }, dir)).done };
}

export default async function probe() {
  const cut = await run({ takes: 1, lost: true });
  await assert.rejects(cut.done, /writer run failed/);
  const block = talkProblems(cut.talks());
  const good = await run({ takes: 1 });
  assert.equal((await good.done).left, undefined);
  const never = await run({ takes: 99 });
  assert.ok((await step(() => never.done, undefined, never.again)).left);
  return { block, confirmed: good.talks()[0], third: never.talks()[0] };
}
