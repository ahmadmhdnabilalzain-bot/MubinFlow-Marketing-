// Results teach the agents (LEDGER 4wl), the export side: a trait that
// holds for three clients of one sector and channel leaves as an agency
// candidate with nothing of the clients in it. The filing side is proved
// in packages/marketing/tests/marketing/services/result-lessons.test.ts.
// Every lesson here is an invented fixture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { traitCandidates, liftBand } from './lib/result-trait-export.mjs';
import { candidates } from './lessons-export.mjs';

const ev = (o = {}) => `result:v1 ch=${o.ch ?? 'instagram'} trait=${
  o.trait ?? 'format:reel-15s'} dir=${o.dir ?? 'win'} n=${o.n ?? 7} imp=${
  o.imp ?? 48123} lift=${o.lift ?? 1.6} sector=${o.sector ?? 'dates'} `
  + `season=${o.season ?? 'none'}`;
const lesson = (client, o = {}) => ({ id: `id-${client}`, client,
  scope: 'client', status: 'approved', roles: ['social-media-manager',
    'creative-director'], artifacts: ['content-calendar'],
  trigger: 'retro', ground: 'brief', rule: 'Do use the reel-15s format '
  + 'on instagram.', evidence: ev(o), quotes: ['reel-15s on instagram: '
  + '7 posts, 48123 impressions'], hits: 0, repeats: 0, held: 0, ...o.l });

const three = ['fx-one', 'fx-two', 'fx-three'];

test('three clients of one sector and channel make a candidate', () => {
  const got = traitCandidates(three.map((c, i) => lesson(c,
    { lift: [1.4, 1.6, 2.2][i] })));
  assert.equal(got.length, 1);
  assert.deepEqual({ ...got[0], note: '' }, { kind: 'result-trait',
    trait: 'format:reel-15s', direction: 'win', sector: 'dates',
    channel: 'instagram', season: null, clients: 3,
    liftBand: '1.5 to 2', packs: ['skills/creative-director/',
      'skills/social-media-manager/'], note: '' });
});

test('two clients, or three in different sectors, make none', () => {
  assert.equal(traitCandidates(three.slice(0, 2).map((c) =>
    lesson(c))).length, 0);
  const split = [lesson('fx-one'), lesson('fx-two'),
    lesson('fx-three', { sector: 'cafes' })];
  assert.equal(traitCandidates(split).length, 0);
  const chans = [lesson('fx-one'), lesson('fx-two'),
    lesson('fx-three', { ch: 'tiktok' })];
  assert.equal(traitCandidates(chans).length, 0);
});

test('only approved client lessons from results count', () => {
  const mix = [lesson('fx-one'), lesson('fx-two'),
    lesson('fx-three', { l: { status: 'proposed' } })];
  assert.equal(traitCandidates(mix).length, 0);
  const retired = [...three.slice(0, 2).map((c) => lesson(c)),
    lesson('fx-three', { l: { status: 'retired' } })];
  assert.equal(traitCandidates(retired).length, 0);
  const one = three.map((c) => lesson(c, { l: { evidence: 'other' } }));
  assert.equal(traitCandidates(one).length, 0);
});

test('a client counted twice is one client', () => {
  const dup = [lesson('fx-one'), { ...lesson('fx-one'), id: 'again' },
    lesson('fx-two')];
  assert.equal(traitCandidates(dup).length, 0);
});

test('a seasonal win stays seasonal, apart from the general one', () => {
  const ram = three.map((c) => lesson(c, { season: 'ramadan' }));
  const gen = [lesson('fx-one'), lesson('fx-two')];
  const got = traitCandidates([...ram, ...gen]);
  assert.equal(got.length, 1);
  assert.equal(got[0].season, 'ramadan');
});

test('no client name, id, copy or figure leaves', () => {
  const text = JSON.stringify(traitCandidates(three.map((c) =>
    lesson(c, { lift: 1.6371, imp: 48123, n: 7 }))));
  for (const bad of three) assert.ok(!text.includes(bad), bad);
  for (const bad of ['48123', '1.6371', 'impressions', 'quotes',
    'evidence', 'Do use', 'id-fx']) assert.ok(!text.includes(bad), bad);
  assert.ok(text.includes('"clients":3'));
});

test('the bands never print the figure', () => {
  assert.equal(liftBand('win', 1.3), '1.25 to 1.5');
  assert.equal(liftBand('win', 2.5), '2 or more');
  assert.equal(liftBand('lose', 0.4), 'under 0.5');
  assert.equal(liftBand('lose', 0.7), '0.65 to 0.8');
});

test('the old agency candidates are unchanged by result lessons', () => {
  assert.deepEqual(candidates(three.map((c) => lesson(c))), []);
});

test('posts are read from a client record, results only', async () => {
  const { postsOf } = await import('./lib/result-posts.mjs');
  const { addPiece, attachResults } = await import(
    './lib/client-record.mjs');
  const p = (id) => ({ id, date: '2026-10-08', channel: 'instagram',
    format: 'reel-15s', idea: `fixture idea ${id}`, hook: `hook ${id}`,
    traits: { hookStyle: 'question' }, season: 'eid' });
  let r = addPiece(addPiece({ version: 1, pieces: [] }, p('a')), p('b'));
  r = attachResults(r, 'a', { period: '2026-10', impressions: 3000,
    metrics: { ctr: 0.02 } });
  const got = postsOf(r);
  assert.equal(got.length, 1);
  assert.deepEqual(got[0].traits, { format: 'reel-15s',
    hookStyle: 'question' });
  assert.equal(got[0].season, 'eid');
  assert.equal(postsOf(r, { periods: ['2026-09'] }).length, 0);
});
