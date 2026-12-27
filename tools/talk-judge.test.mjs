// A piece judged with no buyer reading: the taken version is confirmed in
// the director's own words, from the director's own call (LEDGER 5df).
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { judgingDoors } from './lib/social-order-judge.mjs';
import { fileTalks } from './lib/talk-seat.mjs';

const OWN = 'I would stop for this cover now.';
const PIECE = { kind: 'post', day: '2027-01-05', platform: 'instagram',
  picture: 'a warm loaf on a wooden counter at dawn, soft side light',
  caption: { en: 'Loaves are at your door by six.' },
  design: { copy: { en: { headline: 'Bread by six' } } },
  campaign: { idea: 'Bread before the first cup',
    difference: 'Loaves are at your door by six',
    opens: { who: 'buyer', at: 'the cafe door' },
    scene: { moment: 'a warm loaf changes hands', who: 'a cafe owner',
      trouble: 'the first guests find no bread' },
    question: 'Will it be here tomorrow?', buyer: 'A cafe owner',
    today: 'Bread arrives late',
    things: [{ thing: 'loaf', why: 'it is what they sell' }] } };

test('with no buyer the director is asked, not quoted by code', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'judge-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const talksOf = () => fileTalks(path.join(dir, 'talks.json'));
  let looks = 0;
  const asked = [];
  const { designed } = judgingDoors({ dir: () => dir, jobOf: () => 'J-1',
    talksOf,
    sidecar: () => path.join(dir, 'none.json'), filed: () => {},
    briefOf: async () => ({ business: 'Bakery', languages: ['en'] }),
    brandFor: async () => ({ screens: [], desktop: [] }), lay: true,
    // the first cover would be scrolled past; the mended one stops
    stranger: async () => ({ about: 'bread', stops: looks++ > 0 }),
    resume: async (_c, _o, _k, _asked, make) => make(),
    refusedIdeas: () => [], gated: async (_c, _o, w) => w,
    setOfPiece: async () => ({ opening: false, used: [], things: [],
      passed: [] }),
    door: async (_s, _r, _c, _o, fn) => fn(),
    agents: { repair: async (_b, was) => was, revise: async (_b, was) => was },
    talkSay: () => async (role, step) => {
      asked.push(`${role} ${step}`);
      // a yes only once the mended cover stops
      return JSON.stringify({ confirmed: looks > 1, words: OWN });
    } });
  await designed('c', 'o', PIECE, '', 'p1', '', true);
  const [talk] = talksOf().talks;
  assert.ok(asked.includes('creative-director read'), asked.join(', '));
  assert.equal(talk.turns.find((x) => x.kind === 'confirm').text, OWN);
});
