// "Received and usable?" and every asker's check: three askings in all,
// each on the talk's record before it is made, over restarts; then held
// with the reason. One ruling buys one redo, and only new material.
import { wordsOf } from './lib/refused-testkit.mjs';
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';
import { reopen } from './lib/talk-ruling.mjs';
import { askerCheck, received } from './lib/talk-seat.mjs';
import { talkProblems } from './lib/talks.mjs';

const YES = '{"settled":true,"words":"I work from it."}';
const NO = '{"settled":false,"words":"The hour is missing."}';

/** `reads`: what the maker replies to each asking, the last one for good. */
function world({ reads, change = true }) {
  const w = { reads, asks: 0, redos: [], talks: jobTalks(), material: 'v1',
    filed: [], dead: undefined };
  const say = async (_role, step) => {
    if (step === 'rule') return ruled('Say the hour.', false);
    if (step === 'have') return had('I have it.');
    if (step === 'confirm') return YES;
    w.asks += 1;
    w.dead = structuredClone(w.filed);
    const next = w.reads.length > 1 ? w.reads.shift() : w.reads[0];
    if (next instanceof Error) throw next;
    return next;
  };
  w.run = () => received(w.talks, { prefix: 'direction/x',
    channel: 'direction', maker: 'copywriter',
    director: 'creative-director', say,
    handlesHeld: 'test', material: () => w.material,
    save: () => { w.filed = structuredClone(w.talks); },
    redo: async (asked, isRuling) => {
      w.redos.push([asked, isRuling === true]);
      if (change) w.material = `v${w.redos.length + 1}`;
    } });
  w.problem = () => talkProblems(w.talks)[0];
  return w;
}

/** Minutes from each call to the time its seat may be asked again. */
const WAITS = [11, 51, 301, 361, 361];
const pass = (t, min) => t.mock.timers.tick(min * 60_000);
const clocked = (t) =>
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });

test('unreadable: one asking a pass, each in its time, no count ends it',
  async (t) => {
    clocked(t);
    const w = world({ reads: ['hm'] });
    let talk = await w.run();
    assert.equal(w.asks, 1);
    assert.match(talkProblems([talk])[0], /no answer/);
    for (const [n, gap] of WAITS.entries()) {
      talk = await w.run();
      assert.equal(w.asks, n + 1, 'asked before its time');
      pass(t, gap);
      talk = await w.run();
      assert.equal(w.asks, n + 2);
      assert.match(talkProblems([talk])[0], /no answer/);
    }
  });

test('a readable answer on a later asking is taken', async (t) => {
  clocked(t);
  const w = world({ reads: ['hm', YES] });
  await w.run();
  pass(t, WAITS[0]);
  const talk = await w.run();
  assert.equal(w.asks, 2);
  assert.deepEqual(talkProblems([talk]), []);
});

test('runs that die at the ask are on file, and spaced the same way',
  async (t) => {
    clocked(t);
    const w = world({ reads: [new Error('OUTAGE')] });
    const dies = async () => {
      await assert.rejects(w.run(), /OUTAGE/);
      w.talks = jobTalks(structuredClone(w.dead));
    };
    await dies();
    for (const [n, gap] of WAITS.entries()) {
      await w.run();
      assert.equal(w.asks, n + 1, 'asked before its time');
      w.talks = jobTalks(structuredClone(w.filed));
      pass(t, gap);
      await dies();
      assert.equal(w.asks, n + 2);
    }
    assert.match(talkProblems(w.talks)[0], /not confirmed/);
  });

test('a release has it asked at once, once', async (t) => {
  clocked(t);
  const w = world({ reads: ['hm'] });
  await w.run();
  w.talks[0] = reopen(w.talks[0], 'The line is back.');
  await w.run();
  assert.equal(w.asks, 2);
  await w.run();
  assert.equal(w.asks, 2);
  w.talks[0] = reopen(w.talks[0], 'Once more.');
  w.reads = [YES];
  assert.deepEqual(talkProblems([await w.run()]), []);
});

test('one ruling buys one redo, told that it is a ruling', async () => {
  const w = world({ reads: [NO] });
  await w.run();
  const ruledRedos = w.redos.filter(([, isRuling]) => isRuling);
  assert.deepEqual(ruledRedos.map(([q, ruled]) => [wordsOf(q), ruled]),
    [['Say the hour.', true]]);
  assert.deepEqual(talkProblems(w.talks), []);
});

test('a ruling that changes nothing is not acted on', async () => {
  const w = world({ reads: [NO], change: false });
  for (let n = 0; n < 4; n += 1) await w.run();
  assert.equal(w.redos.filter(([, isRuling]) => isRuling).length, 2);
  assert.equal(w.talks[0].acted, undefined);
  assert.match(w.problem(), /ruled and not acted on/);
});

test('an asker\'s check is spaced the same way over restarts',
  async (t) => {
    clocked(t);
    let filed;
    let asks = 0;
    let talk = { id: 'k', asker: 'creative-director', turns: [{
      by: 'creative-director', kind: 'ask', text: 'Say the hour.',
      at: new Date().toISOString() }] };
    const check = () => askerCheck(talk, async () => {
      asks += 1;
      throw new Error('OUTAGE');
    }, {}, () => { filed = structuredClone(talk); });
    for (const [n, gap] of [...WAITS.entries()].slice(0, 3)) {
      await assert.rejects(check(), /OUTAGE/);
      talk = structuredClone(filed);
      await assert.rejects(check(), { name: 'NotDue' },
        'not to be asked now');
      assert.equal(asks, n + 1, 'asked before its time');
      pass(t, gap);
    }
  });
