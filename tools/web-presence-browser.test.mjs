// Live cursors in two real browsers (W-GAP-CURSORS, LEDGER 4kg, 4vy):
// the order's built page plus the relay on one address; a visitor's
// pointer shows as a ring for the others, and the privacy and off
// rules hold. Skipped (said so) when there is no browser.
import test from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import { prove } from './live/web-presence/prove.mjs';

let chromium = null;
try {
  chromium = await (await import('../packages/site-look/src/chromium.ts'))
    .findChromium();
} catch { chromium = null; }

test('two browsers see each other, and nothing else', {
  skip: chromium ? false : 'no Chromium here', timeout: 240000 },
async () => {
  const log = await prove(chromium);
  const bad = log.filter((l) => !l.pass);
  assert.deepEqual(bad, [], 'steps that failed');
  assert.ok(log.length >= 18, `ran ${log.length} steps`);
});
