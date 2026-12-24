// The ads' chain (LEDGER 5cm): filed before the ad, judged after; a
// generic ad is refused and nothing is filed for it. Stand-in seats.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './lib/ts-load.mjs';
const { adsChain } = await import('./lib/ads-chain.mjs');

const strategy = JSON.stringify({ objective: 'they book a measure',
  pillars: [{ pillar: 'Fit', purpose: 'returns cost a weekend',
    proofSources: ['not known'], formats: ['ad'], topics: ['measure'],
    constraints: ['none'] }],
  notMaking: [{ item: 'a table and a worker', reason: 'any firm' }],
  plain: {} });
const plan = JSON.stringify({ pieces: [{ pillar: 'Fit', buyer: 'a family',
  change: 'books', whyForm: 'one line' }] });
const scenario = JSON.stringify({ who: 'a mother', where: 'hallway',
  happens: 'the sofa will not turn', turn: 'measured at home',
  feel: 'relief', next: 'books' });

function seats(verdict) {
  const filed = [];
  const asked = [];
  const chain = adsChain({
    ask: async ({ task }) => { asked.push(task);
      if (/copywriter\./.test(task)) return scenario;
      return /Plan each piece/.test(task) ? plan : strategy; },
    judge: async () => JSON.stringify(verdict),
    keep: async (_c, _o, x) => { filed.push(x); } });
  return { chain, filed, asked };
}
const start = (chain) => chain.start({ client: 'c', order: 'o',
  brief: {}, languages: ['en'], platforms: ['meta'] });
const ad = [{ id: 'cr-meta', platform: 'meta',
  text: { en: 'Measured at home.', ar: '' } }];

test('the writer is handed the whole chain; a good ad is filed',
  async () => {
    const { chain, filed } = seats({ follows: true, anyFirm: false });
    const s = await start(chain);
    assert.match(s.text, /willNotMake: a table and a worker/);
    assert.match(s.text, /SCENARIO/);
    assert.match(s.text, /buyer: not known/);
    assert.deepEqual(await s.faults(ad), []);
    assert.equal(filed[0].piece, 'cr-meta');
  });

test('planted: an ad any firm could run is refused and not filed',
  async () => {
    const { chain, filed } = seats({ follows: true, anyFirm: true,
      why: 'any furniture firm' });
    const why = await (await start(chain)).faults(ad);
    assert.match(why[0], /any business of the trade/);
    assert.equal(filed.length, 0);
  });

test('planted: with no judge no ad is written', async () => {
  const chain = adsChain({ ask: async () => strategy, judge: null,
    keep: async () => {} });
  await assert.rejects(start(chain), /no ad without a judge/);
});

test('a failed ad goes back up the ladder, then it ends', async () => {
  const { chain, asked } = seats({ follows: true, anyFirm: true,
    why: 'any firm' });
  const s = await start(chain);
  let backs = 0;
  while ((await s.faults(ad)).length && await s.back()) backs++;
  assert.equal(backs, 7);
  const planned = asked.filter((t) => /Plan each piece/.test(t));
  assert.equal(planned.length, 3);
  assert.match(planned.at(-1), /why they were refused/);
  assert.equal(await s.back(), false);
});
