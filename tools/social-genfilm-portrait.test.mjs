import test from 'node:test';
import assert from 'node:assert/strict';
import { judgedPortrait } from './lib/social-genfilm-portrait.mjs';

const brief = { languages: ['en'], business: 'Kestrel Bakery', order: 'o1' };
const fake = (log, faceless = false) => ({
  pictureModel: () => 'm',
  personOf: async (_o, c, look) => log.push(['cast', c.id, look]),
  peopleShot: async (_o, a) => (log.push(['shot', a.character]),
    { bytes: Buffer.from('p'), costUsd: 1, faceless }) });
const ask = (look, door) => judgedPortrait({ look, brief, job: 'j', dir: 'd',
  door });

test('a speaker is cast, then shot as that accepted person', async () => {
  const log = [];
  const got = await ask('a woman of 40 at her counter', fake(log));
  assert.equal(got.costUsd, 1);
  assert.deepEqual(log.map((x) => x[0]), ['cast', 'shot']);
  assert.equal(log[0][1], log[1][1]);
  await ask('a man of 30 at the oven', fake(log));
  assert.notEqual(log[2][1], log[0][1], 'the guest is another person');
});

test('a picture with no believed face stops the film', async () => {
  await assert.rejects(ask('a woman of 40', fake([], true)),
    /no shot was paid for/);
});
