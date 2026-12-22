// The home page shows a screen's Arabic capture on the Arabic page, where
// one is filed, and the English one where its Arabic is not complete.
import test from 'node:test';
import assert from 'node:assert/strict';
import { tour } from './lib/site-build/stage-tour.mjs';

const shot = (id) => ({ src: `${id}.webp`, w: 1600, h: 900 });
const screens = { a: shot('a'), 'a-ar': shot('a-ar'), b: shot('b') };
const g = { product: { ar: 'P', en: 'P' }, screens: ['a', 'b'] };
const page = (lang) => tour(g, 0, { lang, screens, links: ['#'],
  first: { groups: [g] } });

test('the Arabic tour takes the Arabic capture where it is filed', () => {
  assert.match(page('ar'), /a-ar\.webp/);
  assert.match(page('ar'), /"b\.webp"/);
  assert.doesNotMatch(page('en'), /a-ar/);
});
