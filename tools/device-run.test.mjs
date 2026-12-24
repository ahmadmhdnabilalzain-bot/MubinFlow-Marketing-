// LEDGER 4sj: our checks run WebKit and mobile Chromium with real device
// profiles; a browser that cannot start fails the run, never skips it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load } from './lib/device-profiles.mjs';
import { runProfiles } from './device-run.mjs';

const devices = { 'iPhone 15': { viewport: { width: 393 } },
  'Pixel 7': { viewport: { width: 412 } } };
const seen = [];
const engine = (name, wide = false) => ({ launch: async () => ({
  newContext: async (d) => { seen.push([name, d.viewport.width]);
    return { newPage: async () => ({ goto: async () => {},
      evaluate: async () => ({ over: wide }) }) }; },
  close: async () => {} }) });

test('every profile is launched with its device descriptor', async () => {
  seen.length = 0;
  const pw = { devices, webkit: engine('webkit'),
    chromium: engine('chromium') };
  assert.deepEqual(await runProfiles(load(), pw, ['u']), []);
  assert.deepEqual(seen, [['webkit', 393], ['chromium', 412]]);
});

test('a browser that cannot start is a failure', async () => {
  const pw = { devices, chromium: engine('chromium'), webkit: {
    launch: async () => { throw new Error('not installed\nmore'); } } };
  const out = await runProfiles(load(), pw, ['u']);
  assert.deepEqual(out, ['iphone-webkit: not installed']);
});

test('a page that scrolls sideways on a phone fails', async () => {
  const pw = { devices, webkit: engine('webkit', true),
    chromium: engine('chromium') };
  assert.match((await runProfiles(load(), pw, ['u'])).join(),
    /iphone-webkit: u scrolls sideways/);
});

test('CI installs both browsers and runs the profiles', () => {
  const yml = fs.readFileSync(new URL('../.github/workflows/check.yml',
    import.meta.url), 'utf8');
  assert.match(yml, /playwright install --with-deps chromium webkit/);
  assert.match(yml, /run: node tools\/device-run\.mjs/);
  assert.doesNotMatch(yml, /continue-on-error/);
});
