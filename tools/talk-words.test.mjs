// What stands in a talk under an agent's name is that agent's own; what
// code states happened is an event (LEDGER 5df). Each case runs the real
// function with stand-in seats and reads the talk it filed.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import comments from './talk-probes/comment-reading.mjs';
import handOver from './talk-probes/hand-over.mjs';
import judged from './talk-probes/stranger-buyer.mjs';
import { ideaChooser } from './lib/social-ideas-first.mjs';
import { settleWishes, wishFaults } from './lib/wish-checks.mjs';

const texts = (t, kind) => t.turns.filter((x) => x.kind === kind)
  .map((x) => x.text);
const opensAsFact = (t) => assert.equal(t.turns[0].kind, 'event',
  `opened under ${t.turns[0].by}: ${t.turns[0].text}`);

test('a comment reading is handed on as a fact', async () => {
  opensAsFact((await comments()).confirmed);
});

test('a hand-over is a fact, with no answer made up', async () => {
  const { confirmed } = await handOver();
  opensAsFact(confirmed);
  assert.deepEqual(texts(confirmed, 'answer'), []);
});

test("a judged piece's verdict is the reader's reply", async () => {
  const { confirmed } = await judged();
  opensAsFact(confirmed);
  assert.doesNotMatch(texts(confirmed, 'confirm').join(), /Taken: I would/);
});

const P = { buyer: { say: 'b' }, today: [{ say: 't' }],
  cost: [{ say: 'c' }], difference: [{ say: 'd' }] };
const idea = (n) => ({ line: `Line ${n}`, scene: `Scene ${n}`,
  contrast: 'three books, one', difference: 'd',
  opens: { who: 'buyer', at: 'workplace' } });

test("the buyer's choice of idea is filed in its own reply", async () => {
  const none = JSON.stringify({ pick: 0, why: 'none stops me' });
  const one = JSON.stringify({ pick: 1, why: 'this one',
    words: 'I take this line.' });
  let picks = 0;
  const talks = [];
  await ideaChooser(async (c) => ({ text: c.task.includes('<ideas>')
    ? (picks++ ? one : none)
    : JSON.stringify({ ideas: [1, 2, 3, 4].map(idea) }) }))({ talks,
    brief: { positioning: P }, door: (_s, _r, fn) => fn() });
  opensAsFact(talks[0]);
  // its words alone; a no has no need of them, its point is its words
  assert.deepEqual(texts(talks[0], 'confirm'), ['I take this line.']);
  assert.deepEqual(texts(talks[0], 'again'), ['none stops me']);
  assert.ok(JSON.parse(texts(talks[0], 'answer')[0]).length);
});

const SEE = { say: 'Never use see.', ban: ['see'] };
/** The director always says yes; the writer's third mend keeps the wish. */
async function wishTalk() {
  const asked = [];
  const held = {};
  await settleWishes({ caption: 'Come and see it' }, { id: 'o1/wish', held,
    check: (w) => wishFaults([SEE], w),
    say: async (seat, system) => (system.includes('Confirm or not')
      ? JSON.stringify({ settled: true, words: 'I take this piece.' })
      : 'I have the ruling.'),
    mend: async (was, why) => {
      asked.push(why.join('; '));
      return { caption: asked.length > 2 ? 'Come and try it'
        : 'Come and see it' };
    } });
  return { asked, talk: held.talks[0] };
}

test('a mend is told the breach whatever the director says', async () => {
  const { asked } = await wishTalk();
  assert.ok(asked.length > 1);
  for (const why of asked) assert.match(why, /see/);
});

test('a wish talk holds the director\'s own word', async () => {
  const { talk } = await wishTalk();
  opensAsFact(talk);
  assert.deepEqual(texts(talk, 'confirm'), ['I take this piece.']);
  assert.ok(!texts(talk, 'answer').includes('Mended.'));
});
