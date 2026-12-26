// The film script's talk (channel film-seats): a ruling is applied to the
// script before it is filed, a revised or unread script is not confirmed,
// and a refused mend is answered by the writer, not by code.
import { jobTalks } from './lib/had-testkit.mjs';
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { reviseScript } from './lib/social-film-script.mjs';
import { scriptHolds, settleScript } from './lib/social-film-talk.mjs';

const BRIEF = { business: 'Kestrel Bakery', offer: 'Bread for cafes',
  positioning: { buyer: { say: 'A cafe owner in Sharjah' },
    today: [{ say: 'Bread arrives late' }], cost: [{ say: 'Lost covers' }],
    difference: [{ say: 'Loaves by six' }] },
  facts: { offers: [{ source: 'their site',
    say: 'Loaves are delivered by 6 each morning. Order a tasting box' }] } };
const shot = (more) => ({ seconds: 3, motif: true, still: 's', words: '',
  happens: 'Bread comes out', heard: 'An oven door', text: '', screen: '',
  action: 'bread', hour: '6', place: 'a cafe', sound: 'oven', ...more });
const script = (caption) => ({ caption, motif: 'an empty tray',
  person: { who: 'a cafe owner', sex: 'man', age: 45 },
  shots: [shot(), shot(), shot(), shot(), shot({ motif: false }),
    shot({ motif: false }), shot({ motif: false, seconds: 4,
      text: 'At 6. Kestrel Bakery. Order a tasting' })] });
const reading = (ok) => ({ myBusiness: true, clearInThree: true,
  coverShows: true, offerClear: true, wantsMore: true, stronger: ok,
  memorable: true, drama: false, standIns: [], repeats: [], silly: [],
  offered: 'Bread by six', differs: 'It is on time' });
const RULING = 'Mend it: say the hour in the caption.';

/** Stand-in seats; `calls` holds [role, task] of each. */
function seats({ write, content = false }) {
  const calls = [];
  let role;
  const door = async (_step, r, fn) => { role = r; return fn(); };
  const ask = async ({ task }) => {
    calls.push([role, task]);
    if (task.startsWith('You are the buyer')) {
      return { text: JSON.stringify(reading(content)) };
    }
    if (task.includes('Confirm or not')) {
      return { text: '{"settled":true,"words":"I shoot it as written."}' };
    }
    if (task.includes('the manager above both')) {
      return { text: JSON.stringify({ stands: false, words: RULING }) };
    }
    if (task.includes('"confirmed"')) {
      return { text: '{"confirmed":true,"words":"I have it."}' };
    }
    return { text: 'I have it and go on from it.' };
  };
  return { calls, door, ask,
    write: async (task) => JSON.stringify(write(task)) };
}

test('a ruling is applied to the script before the talk ends', async () => {
  const s = seats({ write: (task) => script(task.includes(RULING)
    ? 'Bread by 6, as ruled.' : 'Bread by 6.') });
  const got = { talks: jobTalks(), script: script('Bread by 6.'), base: '',
    reading: reading(false) };
  await settleScript({ ...s, brief: BRIEF, got });
  assert.equal(got.script.caption, 'Bread by 6, as ruled.');
  assert.deepEqual(scriptHolds(got), []);
});

test('a revised script with no reading is not confirmed by the old talk',
  async () => {
    const s = seats({ write: () => script('Bread by six.'), content: true });
    const brief = { ...BRIEF, positioning: {
      buyer: BRIEF.positioning.buyer } };
    const got = { talks: jobTalks(), script: script('Bread by 6.'), base: '', reading: null,
      talks: [] };
    await settleScript({ ...s, brief, got });
    const next = await reviseScript({ ...s, brief, got, notes: 'Say six.' });
    assert.notDeepEqual(scriptHolds(next), []);
    await settleScript({ ...s, brief, got: next });
    assert.deepEqual(scriptHolds(next), []);
    assert.equal(next.talks.length, 2);
    // the director read each script, in the director's own words
    assert.equal(next.talks[1].turns.at(-1).text, 'I shoot it as written.');
  });

test('a mend that breaks a rule is an event the writer answers', async () => {
  const s = seats({ write: () => ({ shots: [] }) });
  const got = { talks: jobTalks(), script: script('Bread by 6.'), base: '',
    reading: reading(false) };
  await settleScript({ ...s, brief: BRIEF, got }).catch(() => {});
  const turns = got.talks[0].turns;
  const answer = turns.filter((x) => x.kind === 'answer').at(-1);
  assert.equal(answer.text, 'I have it and go on from it.');
  assert.ok(turns.some((x) => x.kind === 'event'
    && /broke no shots/.test(x.text)));
  assert.ok(!turns.some((x) => /The script stands/.test(x.text)));
  // the ruling asks for a mend that never passes: nothing may be paid for
  assert.notDeepEqual(scriptHolds(got), []);
});

test('a script the buyer faults in nothing is still the director\'s to take',
  async () => {
    const s = seats({ write: () => script('Bread by 6.'), content: true });
    const got = { talks: jobTalks(), script: script('Bread by 6.'), base: '',
      reading: reading(true), talks: [] };
    await settleScript({ ...s, brief: BRIEF, got });
    const turns = got.talks[0].turns;
    assert.equal(turns.at(-1).text, 'I shoot it as written.');
    assert.match(s.calls.find((c) => c[0] === 'creative-director')[1],
      /Bread by six/);
    assert.equal(turns[0].kind, 'event');
  });

test('the director\'s no holds a script the buyer faults in nothing',
  async () => {
    const s = seats({ write: () => script('Bread by 6.'), content: true });
    const no = { ...s, ask: async (a) => (a.task.includes('Confirm or not')
      ? { text: '{"settled":false,"words":"Show the loaf."}' } : s.ask(a)) };
    const got = { talks: jobTalks(), script: script('Bread by 6.'), base: '',
      reading: reading(true), talks: [] };
    await settleScript({ ...no, brief: BRIEF, got }).catch(() => {});
    assert.ok(got.talks[0].turns.some((t) => t.text === 'Show the loaf.'));
    assert.ok(!got.talks[0].turns.some((t) => t.kind === 'confirm'
      && /Taken/.test(t.text)));
  });
