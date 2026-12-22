// A long menu entry or action wraps onto the next line and is read back
// whole: no order is stopped by the length of a client's words (4za).
import test from 'node:test';
import assert from 'node:assert/strict';
import { cardLines } from './lib/concept-card-lines.mjs';
import { englishOfScreen } from './lib/site-first-screen.mjs';

const LONG = 'Celebration cakes for weddings, graduations and every family '
  + 'gathering we are asked to bake for';
const WORD = 'w'.repeat(90);

test('long words wrap and come back as they were', () => {
  const layout = cardLines({ brief: {}, deliverables: [],
    products: ['Oven'], menu: ['Home', LONG, WORD, 'Contact'],
    floorAction: `Order ${LONG}` });
  for (const l of layout) assert.ok(l.length <= 80, l);
  const en = englishOfScreen({ layout, suite: { live: ['Oven'] },
    headline: 'Bread', message: 'Fresh.',
    heroTreatment: 'A Live mark on Oven.' });
  assert.deepEqual(en.menu, ['Home', LONG, WORD, 'Contact']);
  assert.deepEqual(en.actions, [`Order ${LONG}: Oven`]);
});
