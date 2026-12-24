// The demo label printed under a screen is the label alone, however the
// concept words the sentence around it.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { demoLabelOf } from './lib/site-first-screen.mjs';

const WANT = 'Example: demo with fictional data';

test('before "beside", in quotes, or at a full stop: the same label', () => {
  for (const hero of [`The label ${WANT} beside demo screens.`,
    `a button, label '${WANT}'. Section four is dark.`,
    `the full name, then the label ${WANT}. Foot of the screen: one `
      + 'button. The label stays beside demo screens.']) {
    assert.equal(demoLabelOf(hero), WANT);
  }
  assert.equal(demoLabelOf('no screens here'), null);
});
