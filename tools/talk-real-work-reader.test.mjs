// The buyer's talk after "does not stand": only changed words the director
// then takes end it (LEDGER 5dp). The real judging, stand-in seats.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judgingDoors } from './lib/social-order-judge.mjs';
import { fileTalks } from './lib/talk-seat.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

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

// `mends`: what the writer's words gain each time; `takes`: the director's
// yes or no when asked about the work made on the ruling
async function reader({ mends, takes }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reader-work-'));
  const talksOf = () => fileTalks(path.join(dir, 'talks.json'));
  const asked = [];
  let n = 0;
  const writer = async (_b, was) => ({ ...was,
    caption: { en: `${was.caption.en}${mends(n += 1)}` } });
  const { designed } = judgingDoors({ dir: () => dir, jobOf: () => 'J-1',
    talksOf,
    sidecar: () => path.join(dir, 'none.json'), filed: () => {},
    briefOf: async () => BRIEF, brandFor: async () => ({}),
    buyer: async () => reading(false),
    resume: async (_c, _o, _k, _asked, make) => make(),
    refusedIdeas: () => [], gated: async (_c, _o, w) => w,
    setOfPiece: async () => ({ opening: false, used: [], things: [],
      passed: [] }),
    door: async (_s, _r, _c, _o, fn) => fn(),
    agents: { repair: writer, revise: writer },
    talkSay: () => async (_role, step, task) => {
      if (step === 'read') {
        return '{"confirmed":false,"words":"The buyer does not take it."}';
      }
      if (step === 'have') return had('I have the ruling.');
      if (step !== 'confirm') return ruled('Name the hour it arrives.', false);
      asked.push(task);
      return takes ? '{"settled":true,"words":"I take it."}'
        : '{"settled":false,"words":"Still no hour."}';
    } });
  let error = null;
  await designed('c', 'o', PIECE, '', 'p1', '', true)
    .catch((e) => { error = e; });
  return { error, asked, talk: talksOf().talks[0] };
}

test('stranger-buyer: spaces alone are no work on a ruling', async () => {
  const got = await reader({ mends: () => ' ', takes: true });
  assert.match(String(got.error?.message), /not acted on/);
  assert.equal(got.asked.length, 0);
});

test('stranger-buyer: changed words need the director\'s own yes',
  async () => {
    const no = await reader({ mends: (i) => ` By six, ${i}.`, takes: false });
    assert.match(String(no.error?.message), /not (confirmed|acted)/);
    assert.ok(no.asked.length);
    const yes = await reader({ mends: (i) => ` By six, ${i}.`, takes: true });
    assert.equal(yes.error, null);
    assert.equal(yes.asked.length, 1);
    assert.match(yes.asked[0], /By six/);
  });
