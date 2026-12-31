// Screens filed on an order need their folder's record and its screen
// list with the fictional-data label: without both the website brief
// gets no proof row and the site is refused.
import { LIVE } from './lib/website-order.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { proofOf, screensItem } from './lib/site-proof.mjs';
import { plantScreens } from './lib/planted-screens.mjs';

const order = plantScreens(JSON.parse(fs.readFileSync(
  `${LIVE}/order.json`, 'utf8')));

test('every product with screens on file has its proof row', () => {
  const names = [...new Set(order.screenAssets.map((a) => a.product))];
  const proof = proofOf(names.map((name) => ({ name, screens: [] })), {},
    order.screenAssets).map((r) => r.item);
  for (const n of names) {
    assert.ok(proof.some((i) => i.startsWith(screensItem(n))), n);
  }
});
