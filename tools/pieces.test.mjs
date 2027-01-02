import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generatePieces } from './lib/pieces.mjs';

const art = (o) => ({ needs: [], cadence: 'per-campaign', ...o });
const stage = (over = {}) => ({
  stage: 's', order: ['a', 'b'],
  pieceKinds: {
    video: { types: ['reel'], declares: ['is-video'] },
    picture: { types: ['static'], declares: [] } },
  pieceLanguages: { en: [], ar: ['arabic'] },
  artifacts: {
    a: art({ perPiece: ['picture', 'video'] }),
    b: art({ needs: [{ artifact: 'a' }], perPiece: ['video'],
      perCampaignStart: true }),
  }, ...over });
const withRows = (rows, order) => stage({ artifacts: { ...stage().artifacts,
  ...rows }, ...(order ? { order } : {}) });
const bad = (s, re) => assert.throws(() => generatePieces([s]), re);

test('names the documents of each kind in order of work', () => {
  const p = generatePieces([stage()]);
  assert.deepEqual(p.documents, { picture: ['a'], video: ['a', 'b'] });
  assert.deepEqual(p.kinds, { picture: ['static'], video: ['reel'] });
  assert.deepEqual(p.declares, { picture: [], video: ['is-video'] });
  assert.deepEqual(p.languages, { ar: ['arabic'], en: [] });
  assert.deepEqual(p.campaign, ['b']);
});

test('gives one content type its own conditions', () => {
  const picture = (typeDeclares) => stage({ pieceKinds: {
    video: { types: ['reel'], declares: ['is-video'] },
    picture: { types: ['static'], declares: [], typeDeclares } } });
  assert.deepEqual(generatePieces([picture({ static: ['still'] })])
    .typeDeclares, { static: ['still'] });
  assert.throws(() => generatePieces([picture({ reel: ['still'] })]),
    /typeDeclares "reel"/);
});

test('refuses a content type in two kinds', () => {
  bad(stage({ pieceKinds: { video: { types: ['reel'], declares: [] },
    picture: { types: ['reel'], declares: [] } } }), /reel/);
});

test('refuses a piece document that is not keyed', () => {
  bad(withRows({ a: art({ cadence: 'monthly', perPiece: ['video'] }) }),
    /keyed cadence/);
});

test('refuses an unknown kind', () => {
  bad(withRows({ a: art({ perPiece: ['film'] }) }), /film/);
});

test('refuses a perPiece that is not a list', () => {
  bad(withRows({ a: art({ perPiece: 'video' }) }), /not a list/);
});

test('refuses a piece row that is missing from the order', () => {
  bad(withRows({ c: art({ perPiece: ['video'] }) }), /not in the order/);
});

test('refuses a kind that no row names', () => {
  bad(stage({ pieceKinds: { video: { types: ['reel'], declares: [] },
    picture: { types: ['static'], declares: [] },
    film: { types: ['clip'], declares: [] } } }), /film is named by no/);
});

test('refuses a document placed before what it needs', () => {
  bad(stage({ order: ['b', 'a'] }), /not before it/);
});

test('refuses a conditional need that is not before it in the order', () => {
  const b = art({ perPiece: ['video'], needsWhen: [{ artifact: 'a' }] });
  bad(withRows({ b }, ['b', 'a']), /not before it/);
  const c = art({ perPiece: ['picture'], needsWhen: [{ artifact: 'b' }] });
  bad(withRows({ c }, ['a', 'b', 'c']), /not before it/);
});

test('refuses kinds that declare no list, or a language not a list', () => {
  bad(stage({ pieceKinds: { video: { types: ['reel'] },
    picture: { types: ['static'], declares: [] } } }), /declares/);
  bad(stage({ pieceLanguages: { en: 'x' } }), /not a list/);
});

test('gives empty lists when the data names no kinds', () => {
  const p = generatePieces([{ stage: 's', order: [], artifacts: {} }]);
  assert.deepEqual(p, { kinds: {}, declares: {}, languages: {},
    documents: {}, campaign: [], startsWhen: {}, startsOn: {},
    typeDeclares: {} });
});

test('names the conditions that a document starts only under', () => {
  const rows = { b: art({ needs: [{ artifact: 'a' }], perPiece: ['video'],
    startsWhenAny: ['is-video', 'asked'] }),
  c: art({ perPiece: ['video'], needsWhen: [{ artifact: 'a',
    whenId: 'asked', holdsWhen: 'agent' }] }) };
  const p = generatePieces([withRows(rows, ['a', 'b', 'c'])]);
  assert.deepEqual(p.startsWhen, { b: ['asked', 'is-video'] });
});

test('refuses a start condition that no row or kind names', () => {
  bad(withRows({ b: art({ perPiece: ['video'],
    startsWhenAny: ['nothing'] }) }), /no condition/);
});

test('refuses a start condition on a document not made for a piece', () => {
  bad(withRows({ b: art({ startsWhenAny: ['is-video'] }) }), /for each piece/);
});

test('does not ask a kind for a need only another kind declares', () => {
  const rows = { a: art({ perPiece: ['picture', 'video'] }),
    b: art({ needs: [{ artifact: 'a' }], perPiece: ['video'],
      needsWhen: [] }),
  c: art({ needs: [{ artifact: 'a' }], perPiece: ['picture', 'video'],
    needsWhen: [{ artifact: 'b', whenId: 'is-video', holdsWhen: 'agent' }] }) };
  const p = generatePieces([withRows(rows, ['a', 'b', 'c'])]);
  assert.deepEqual(p.documents.picture, ['a', 'c']);
});

test('names what a document starts when it reaches a status', () => {
  const rows = { a: art({ perPiece: ['picture', 'video'],
    startsOn: [{ when: 'released', starts: ['c'] }] }),
  c: art({ needs: [{ artifact: 'a' }], perPiece: ['video'] }) };
  const p = generatePieces([withRows(rows, ['a', 'b', 'c'])]);
  assert.deepEqual(p.startsOn, { a: [{ when: 'released',
    starts: ['c'] }] });
});

test('refuses a start on a status that does not exist or a target that '
  + 'is not keyed', () => {
  bad(withRows({ a: art({ perPiece: ['picture', 'video'], startsOn: [{
    when: 'seen', starts: ['b'] }] }) }), /startsOn when/);
  bad(withRows({ a: art({ perPiece: ['picture', 'video'], startsOn: [{
    when: 'released', starts: ['m'] }] }),
  m: art({ cadence: 'monthly' }) }), /not a keyed document/);
  bad(withRows({ a: art({ perPiece: ['picture', 'video'], startsOn: [{
    when: 'released', starts: ['nope'] }] }) }), /not a keyed document/);
});

test('carries a start rule that holds where the body declares', () => {
  const declares = { path: ['first', 'declares'], is: 'is-video' };
  const rows = { a: art({ perPiece: ['picture', 'video'],
    startsOn: [{ when: 'released', starts: ['c'], declares }] }),
  c: art({ needs: [{ artifact: 'a' }], perPiece: ['video'] }) };
  const p = generatePieces([withRows(rows, ['a', 'b', 'c'])]);
  assert.deepEqual(p.startsOn, { a: [{ when: 'released', starts: ['c'],
    declares }] });
});

test('refuses a start rule whose declaration has no path or no id', () => {
  const rule = (declares) => ({ a: art({ perPiece: ['picture', 'video'],
    startsOn: [{ when: 'released', starts: ['b'], declares }] }) });
  bad(withRows(rule({ path: [], is: 'x' })), /declares has a path/);
  bad(withRows(rule({ path: ['p'] })), /declares has a path/);
});
