import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generatePieces } from './lib/pieces.mjs';

const stage = (over = {}) => ({
  stage: 's', order: ['a', 'b'],
  pieceKinds: { video: ['reel'], picture: ['static'] },
  artifacts: {
    a: { needs: [], cadence: 'per-campaign', perPiece: ['picture', 'video'] },
    b: { needs: [{ artifact: 'a' }], cadence: 'per-campaign',
      perPiece: ['video'], perCampaignStart: true },
  }, ...over });

test('names the documents of each kind in order of work', () => {
  const p = generatePieces([stage()]);
  assert.deepEqual(p.documents, { picture: ['a'], video: ['a', 'b'] });
  assert.deepEqual(p.kinds, { picture: ['static'], video: ['reel'] });
  assert.deepEqual(p.campaign, ['b']);
});

test('refuses a content type in two kinds', () => {
  const s = stage({ pieceKinds: { video: ['reel'], picture: ['reel'] } });
  assert.throws(() => generatePieces([s]), /reel/);
});

test('refuses a piece document that is not keyed', () => {
  const a = { needs: [], cadence: 'monthly', perPiece: ['video'] };
  assert.throws(() => generatePieces([stage({
    artifacts: { a, b: stage().artifacts.b } })]), /keyed cadence/);
});

test('refuses an unknown kind', () => {
  const a = { needs: [], cadence: 'per-campaign', perPiece: ['film'] };
  assert.throws(() => generatePieces([stage({
    artifacts: { a, b: stage().artifacts.b } })]), /film/);
});

test('refuses a document placed before what it needs', () => {
  assert.throws(() => generatePieces([stage({ order: ['b', 'a'] })]),
    /comes before/);
});

test('gives empty lists when the data names no kinds', () => {
  const p = generatePieces([{ stage: 's', order: [], artifacts: {} }]);
  assert.deepEqual(p, { kinds: {}, documents: {}, campaign: [] });
});
