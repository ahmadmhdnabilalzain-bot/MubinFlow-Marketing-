// The guide tells the client the card the print file makes: the figures
// come from the kit's own constants, so the two cannot differ.
import test from 'node:test';
import assert from 'node:assert/strict';
import './lib/logo-tsx.mjs';
import { guidePage } from './lib/logo-guide.mjs';

const K = await import(new URL(
  '../packages/business-kit/src/card-size.ts', import.meta.url).href);
const P = await import(new URL(
  '../packages/business-kit/src/print.ts', import.meta.url).href);
const H = await import(new URL(
  '../packages/business-kit/src/takumi-cards.ts', import.meta.url).href);
const T = await import(new URL(
  '../packages/business-kit/src/takumi-print.ts', import.meta.url).href);

test('every print path uses the one card size and bleed', () => {
  assert.deepEqual([P.CARD, H.CARD_MM], [K.CARD, K.CARD]);
  assert.deepEqual([P.BLEED, T.BLEED_MM, P.CARD_SAFE],
    [K.BLEED, K.BLEED, K.CARD_SAFE]);
});

test('both guides state the figures of the print file', () => {
  const [w, h] = P.CARD;
  const en = guidePage('en', 'Zaytoon Cafe');
  assert.match(en, new RegExp(`card size: ${w} x ${h} mm, with ${P.BLEED} mm`
    + ` bleed[^<]*${P.CARD_SAFE} mm inside`));
  // the Arabic page says the same figures, in Arabic once the line has
  // passed both reads and in English while it is held
  const ar = guidePage('ar', 'مقهى زيتون');
  assert.match(ar, new RegExp(`${w} [x×] ${h} (mm|مم)[^<]*${P.BLEED} (mm|مم)`
    + `[^<]*${P.CARD_SAFE} (mm|مم)`));
  assert.doesNotMatch(en + ar, /85 ?[x×] ?55|\{[a-z]+\}/);
});
