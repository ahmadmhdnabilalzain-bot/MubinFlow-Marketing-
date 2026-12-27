// A step run again over work its talk has confirmed asks no one: no new
// talk is opened over the same script or the same fact sheet.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import { sheetOf } from './lib/document-sheet.mjs';
import { settleScript } from './lib/social-film-talk.mjs';
import { had, jobTalks } from './lib/had-testkit.mjs';
import { settle } from './lib/talks.mjs';

const BRIEF = { business: 'Kestrel Bakery', offer: 'Bread for cafes',
  positioning: { buyer: { say: 'A cafe owner in Sharjah' },
    today: [{ say: 'Bread arrives late' }], cost: [{ say: 'Lost covers' }],
    difference: [{ say: 'Loaves by six' }] },
  facts: { offers: [{ source: 'their site',
    say: 'Loaves are delivered by 6 each morning. Order a tasting box' }] } };
const shot = (more) => ({ seconds: 3, motif: true, still: 's', words: '',
  happens: 'Bread comes out', heard: 'An oven door', text: '', screen: '',
  action: 'bread', hour: '6', place: 'a cafe', sound: 'oven', ...more });
const SCRIPT = { caption: 'Bread by 6.', motif: 'an empty tray',
  person: { who: 'a cafe owner', sex: 'man', age: 45 },
  shots: [shot(), shot(), shot(), shot(), shot({ motif: false }),
    shot({ motif: false }), shot({ motif: false, seconds: 4,
      text: 'At 6. Kestrel Bakery. Order a tasting' })] };
const reading = (ok) => ({ myBusiness: true, clearInThree: true,
  coverShows: true, offerClear: true, wantsMore: true, stronger: ok,
  memorable: true, drama: false, standIns: [], repeats: [], silly: [],
  offered: 'Bread by six', differs: 'It is on time' });

// the reader answers in its own words, as it is asked to
const CLEAN = '{"lost":[],"wrong":[],"words":"Nothing is lost now."}';
const LINE = { area: 'product', say: 'It sorts post', page: '1' };
const LOST = { area: 'product', say: 'It files post too', page: '1' };

test('a confirmed fact sheet is not talked over again', async () => {
  let asked = 0;
  const ask = async (q) => {
    asked += 1;
    // a ruling and a confirmation are each the seat's own words
    if (/"confirmed"|"ruling"|you have this ruling/
      .test(`${q.system} ${q.task}`)) return { text: had('I have it.') };
    if (q.role === 'client-onboarding') {
      return { text: JSON.stringify({ facts: q.task.includes('[THE SHEET]')
        ? [LINE, LOST] : [LINE] }) };
    }
    return { text: q.task.includes('files post too') ? CLEAN
      : JSON.stringify({ lost: [LOST], wrong: [],
        words: 'One point is lost.' }) };
  };
  const keep = { state: {} };
  const run = () => sheetOf({ ask, name: 'a.pdf', doc: 'doc-1', keep,
    text: '[Page 1, text layer]\nIt sorts post and files it.' });
  const first = await run();
  const was = asked;
  const again = await run();
  assert.equal(asked - was, 0);
  assert.deepEqual(again.facts.map((f) => f.say),
    first.facts.map((f) => f.say));
});

test('a script its talk has confirmed is not talked over again', async () => {
  let asked = 0;
  const got = { script: SCRIPT, base: '', reading: reading(true) };
  const ask = async (c) => {
    asked += 1;
    if (c.task.includes('Confirm or not')) {
      return { text: '{"settled":true,"words":"I shoot it as written."}' };
    }
    return { text: JSON.stringify(reading(true)) };
  };
  const run = () => settleScript({ ask,
    write: async () => JSON.stringify(SCRIPT), brief: BRIEF, got });
  await run();
  const was = asked;
  await run();
  assert.equal(asked - was, 0);
  assert.equal(got.talks.length, 1);
});

test('the same points said twice: no call and no new number', async () => {
  const talks = jobTalks();
  let asked = 0;
  const spec = (answer) => ({ id: 'points', channel: 'hand-over',
    opener: 'copywriter', answerer: 'creative-director',
    about: 'Is it usable?', answer, material: () => 'the draft',
    read: async () => {
      asked += 1;
      return { settled: true, words: 'Taken.' };
    } });
  await settle(talks, spec('First points.'));
  await settle(talks, spec('New points.'));
  const was = asked;
  await settle(talks, spec('New points.'));
  assert.equal(asked - was, 0);
  assert.deepEqual(talks.map((t) => t.id), ['points', 'points#2']);
});
