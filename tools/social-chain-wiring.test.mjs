// The chain through the order's real machine (LEDGER 5cm): the real
// chain seats, prompts, parsing and doors, only the model's answers
// stood in (nothing spent). A loose wire must fail here.
import './lib/own-site-fixture.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './lib/ts-load.mjs';
const { rehearse } = await import('./lib/social-rehearsal.mjs');
const { standIns } = await import('./lib/social-rehearsal-standins.mjs');
const { chainSeats } = await import('./lib/social-chain-seats.mjs');

const STRATEGY = { objective: 'They book a call', pillars: [{
  pillar: 'Proof', purpose: 'they doubt it', proofSources: ['not known'],
  formats: ['post'], topics: ['one day'], constraints: ['none'] }],
notMaking: [{ item: 'stock scenes', reason: 'fit any firm' }],
rivals: { allShow: ['stock'], weDoNot: 'we show one day' },
plain: { en: 'We show one day of your work.' } };
const ROW = { pillar: 'Proof', buyer: 'the owner', change: 'believes it',
  whyForm: 'shows the step' };
const SCENARIO = { who: 'the owner', where: 'the office', happens: 'a claim',
  turn: 'answered', feel: 'relief', next: 'books a call' };

// a stand-in model: the judge says yes `goodFor` times, then refuses
function model(goodFor, seen) {
  let judged = 0;
  return async ({ task }) => {
    seen.push(task);
    const say = (x) => ({ text: JSON.stringify(x) });
    if (task.includes('file a short strategy')) return say(STRATEGY);
    if (task.includes('Plan each piece')) {
      const slots = /\[DATA the slots[^\n]*\n([^\n]*)/.exec(task)[1];
      return say({ pieces: JSON.parse(slots).map(() => ROW) });
    }
    if (task.includes('write the short scenario')) return say(SCENARIO);
    const ok = judged++ < goodFor;
    return say({ follows: true, anyFirm: !ok,
      why: ok ? '' : 'a table and a worker' });
  };
}

async function run(goodFor) {
  const fakes = standIns();
  const seen = [], lines = [];
  fakes.chain = chainSeats(model(goodFor, seen));
  const good = await rehearse((s) => lines.push(s), fakes);
  return { good, seen, text: lines.join('\n'), log: fakes.log };
}

test('real chain seats carry the order to delivery', async () => {
  const r = await run(999);
  assert.ok(r.good, r.text);
  // the studies reach the strategist (5cm)
  assert.match(r.seen[0], /the studies/);
  assert.match(r.text, /p1 says why to the client: We show one day/);
});

test('planted: a judge that refuses, and no picture is made', async () => {
  const r = await run(0);
  assert.equal(r.good, false);
  assert.match(r.text, /refused before any picture/);
  assert.deepEqual(r.log.filter((l) => ['picture', 'design', 'motion-render']
    .includes(l.call)), []);
});

test('planted: changed words the judge refuses reach no picture',
  async () => {
    const r = await run(1);
    assert.equal(r.good, false);
    assert.match(r.text, /refused before any picture or film/);
  });
