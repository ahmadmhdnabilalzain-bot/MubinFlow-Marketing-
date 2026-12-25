// The brand's logo keeps its own colours on a card; the two-colour rule
// is for everything else.
import test from 'node:test';
import assert from 'node:assert/strict';
import { colourFaults } from './lib/card-ban-text.mjs';

const face = (role) => ({ ground: '#0f2a2e', lines: [{ hex: '#f6f2e9',
  font: 'body' }], boxes: [{ role, hex: '#b4572b' }], vector: true,
  cmyk: { '#0f2a2e': [1], '#f6f2e9': [1], '#b4572b': [1] } });
const many = (role) => colourFaults(face(role))
  .some((f) => /colours on one face/.test(JSON.stringify(f)));

test('a logo colour is not a third colour', () => {
  assert.equal(many('logo'), false);
  assert.equal(many('rule'), true);
});
