// Site checks cover every settled width, the phone upright and sideways.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WIDTHS } from './lib/site-build/gates.mjs';
import { QA_WIDTHS, viewportOf } from './lib/site-qa.mjs';

test('the build gate and the site check reach 1920 and 390', () => {
  for (const w of [390, 1920]) assert.ok(WIDTHS.includes(w), `gate ${w}`);
  for (const w of [320, 390, 768, 1024, 1440, 1920]) {
    assert.ok(QA_WIDTHS.includes(w), `check ${w}`);
  }
});

test('a phone held sideways is checked at its own height', () => {
  assert.ok(QA_WIDTHS.includes(844));
  assert.deepEqual(viewportOf(844), { width: 844, height: 390 });
  assert.deepEqual(viewportOf(390), { width: 390, height: 900 });
});
