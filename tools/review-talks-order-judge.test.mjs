// The reader's talk on a piece always has someone to move it on: a fault
// of our checks goes to the writer as an event, the reader reads what
// came back, and a reader that cannot be read stops loudly.
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgingDoors, readerVerdict }
  from './lib/social-order-judge.mjs';

test('the reader\'s turn is its own replies, or a loud stop', () => {
  const reply = { clearInThree: false };
  assert.deepEqual(readerVerdict({ why: [], cold: ['x'], heard: [reply] }),
    { settled: false, words: JSON.stringify(reply) });
  assert.deepEqual(readerVerdict({ why: ['y'], cold: [], heard: [reply] }),
    { settled: false, words: JSON.stringify(reply) });
  for (const heard of [[], [{ unread: 'offered' }]]) {
    assert.throws(() => readerVerdict({ why: [], cold: ['x'], heard }),
      /asked twice/);
  }
});

test('a mend our checks fault is still read, and the fault is an event',
  async () => {
    const talks = [];
    const reads = [{ clearInThree: false }, { clearInThree: true },
      { clearInThree: true }];
    let mends = 0;
    const piece = { kind: 'text', caption: 'Dates, boxed today.',
      campaign: { idea: 'The last box', scene: { who: 'a seller',
        moment: 'at the counter', trouble: 'no box left' },
      things: [{ thing: 'a date box', why: 'she sells them' }],
      question: 'Is one left?' } };
    const k = { proof: () => [], talksOf: () => ({ talks, save: () => {} }),
      talkSay: () => async () => { throw new Error('no ruling due'); },
      door: (...a) => a.at(-1)(), resume: (...a) => a.at(-1)(),
      gated: (_c, _o, w) => w, filed: () => {}, sidecar: () => '/none',
      briefOf: async () => ({ languages: ["en"],
        positioning: { difference: [] } }),
      brandFor: async () => ({}), refusedIdeas: () => [],
      setOfPiece: async () => ({ things: [], passed: [] }),
      chooseIdea: async () => '',
      buyer: async () => reads.shift(),
      // the first mend carries a design on a piece that may hold none
      agents: { repair: async () => (mends++ ? piece
        : { ...piece, design: {} }) } };
    await judgingDoors(k).designed({}, {}, piece);
    const [t] = talks;
    assert.ok(t.turns.some((x) => x.kind === 'event'
      && /may|only a post/.test(x.text)), 'the fault is a fact');
    assert.equal(t.state, 'confirmed');
    assert.equal(reads.length, 0, 'the reader read each mended version');
    assert.equal(t.turns.at(-1).text, JSON.stringify({ clearInThree: true }));
  });
