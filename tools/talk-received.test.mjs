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

test('unreadable three times: held with the reason, no fourth asking',
  async () => {
    const w = world({ reads: ['hm'] });
    const talk = await w.run();
    assert.equal(w.asks, 3);
    assert.match(talkProblems([talk])[0], /no answer/);
    await w.run();
    assert.equal(w.asks, 3);
  });

test('a readable answer on a later asking is taken', async () => {
  const w = world({ reads: ['hm', YES] });
  const talk = await w.run();
  assert.equal(w.asks, 2);
  assert.deepEqual(talkProblems([talk]), []);
});

test('runs that die at the ask are counted: three in all', async () => {
  const w = world({ reads: [new Error('OUTAGE')] });
  for (let n = 0; n < 3; n += 1) {
    await assert.rejects(w.run(), /OUTAGE/);
    w.talks = jobTalks(structuredClone(w.dead));
  }
  const talk = await w.run();
  assert.equal(w.asks, 3);
  assert.match(talkProblems([talk])[0], /no answer/);
});

test('reopen gives three askings more', async () => {
  const w = world({ reads: ['hm'] });
  await w.run();
  w.talks[0] = reopen(w.talks[0], 'The line is back.');
  await w.run();
  assert.equal(w.asks, 6);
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

test('an asker\'s check counts the same way over restarts', async () => {
  let filed;
  let asks = 0;
  let talk = { asker: 'creative-director', turns: [] };
  const check = () => askerCheck(talk, async () => {
    asks += 1;
    throw new Error('OUTAGE');
  }, {}, () => { filed = structuredClone(talk); });
  for (let n = 0; n < 3; n += 1) {
    await assert.rejects(check(), /OUTAGE/);
    talk = structuredClone(filed);
  }
  assert.equal(await check(), false);
  assert.equal(asks, 3);
});
