// The reader's talk on a piece: the director's turns are the seat's own
// words, never the fault list or raw JSON, and a ruling the writer does
// not act on holds (LEDGER 5df). Seats are stand-ins; nothing is paid.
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
const OWN = 'I still do not believe the loaf is on time.';

async function run({ takes, stands, changes, reply = (w) => w }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reader-words-'));
  const talksOf = () => fileTalks(path.join(dir, 'talks.json'));
  const orders = [];
  const paid = [];
  let reads = 0;
  const writer = async (_b, was, why) => {
    if (JSON.stringify(why ?? '').includes('Name the hour.')) {
      orders.push(why);
      paid.push('ruled');
      if (!changes) return was;
    }
    return { ...was, caption: { en: `${was.caption.en} Six.` } };
  };
  const { designed } = judgingDoors({ dir: () => dir, talksOf,
    sidecar: () => path.join(dir, 'none.json'), filed: () => {},
    briefOf: async () => BRIEF, brandFor: async () => ({}),
    buyer: async () => {
      paid.push('buyer');
      return reading(reads++ >= takes);
    },
    resume: async (_c, _o, _k, _asked, make) => make(),
    refusedIdeas: () => [], gated: async (_c, _o, w) => w,
    setOfPiece: async () => ({ opening: false, used: [], things: [],
      passed: [] }),
    door: async (_s, _r, _c, _o, fn) => fn(),
    agents: { repair: writer, revise: writer },
    talkSay: () => async (_role, step) => (step === 'have'
      ? had('I have the ruling.') : step === 'read'
        ? reply(OWN) : ruled('Name the hour.', stands)),
  });
  const done = designed('c', 'o', PIECE, '', 'p1', '', true);
  return { done, orders, paid, talks: () => talksOf().talks };
}

test('the director speaks in its own words', async () => {
  const r = await run({ takes: 1, stands: true, changes: true });
  await r.done;
  const said = r.talks()[0].turns.filter((x) =>
    x.by === 'creative-director' && x.kind !== 'event');
  assert.ok(said.length);
  for (const t of said) assert.equal(t.text, OWN);
});

test('a JSON handed back as words is asked again', async () => {
  let n = 0;
  const reply = (w) => ((n += 1) % 2 ? '{"faults":[]}' : w);
  const r = await run({ takes: 1, stands: true, changes: true, reply });
  await r.done;
  assert.ok(!JSON.stringify(r.talks()).includes('faults'));
});

test('a ruling that does not stand reaches the writer', async () => {
  const r = await run({ takes: 99, stands: false, changes: true });
  await r.done;
  assert.equal(r.orders.length, 1);
});

test('a writer who changes nothing on the ruling holds', async () => {
  const r = await run({ takes: 99, stands: false, changes: false });
  await assert.rejects(r.done, /ruled and not acted on/);
  // held: no buyer is paid to read the same words again
  assert.equal(r.paid.at(-1), 'ruled');
});
