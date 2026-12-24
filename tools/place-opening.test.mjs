// Any client's directed opening is placed on the composed home page: its
// style fenced, only hashed scripts, every panel on a page that opens on
// the panel's picture (5cb).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { openingPanelFaults } from './lib/opening-panels.mjs';
import { fenced, placeOpening } from './lib/place-opening.mjs';

const order = path.join(import.meta.dirname, '..', 'jobs',
  'mubinflow-ae-site');

function site() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-'));
  const en = path.join(dir, 'en');
  fs.mkdirSync(en);
  const head = '<head><meta http-equiv="Content-Security-Policy"\n content='
    + '"default-src \'self\'; script-src \'sha256-a\'"></head>';
  fs.writeFileSync(path.join(en, 'index.html'), `<html>${head}<body>`
    + '<main id="main"><section class="hero st sty-hero"><h1>Old</h1>'
    + '</section></main></body></html>');
  for (const p of ['insurance-brokers', 'marketing', 'projects']) {
    fs.writeFileSync(path.join(en, `${p}.html`), '<html><body><main>'
      + `<h1>${p}</h1><h2>One</h2><h2>Two</h2>`
      + '<a href="index.html">Home</a></main></body></html>');
  }
  return dir;
}

test('the sheet holds only inside the block', () => {
  const css = fenced(':root{--a:1}\nbody{margin:0}\n.wi-3d .wi-pin{x:0}\n'
    + '@font-face{font-family:wi}');
  assert.match(css, /^@font-face/);
  assert.match(css, /@scope \(\.wi\)/);
  assert.match(css, /:scope\{--a:1\}/);
  assert.match(css, /:scope\.wi-3d \.wi-pin/);
  assert.doesNotMatch(css, /body\{/);
});

test('the order\'s opening takes the first screen, and its panels lead on',
  async () => {
    const dir = site();
    assert.deepEqual(await placeOpening(dir, order), []);
    const home = path.join(dir, 'en', 'index.html');
    const html = fs.readFileSync(home, 'utf8');
    assert.doesNotMatch(html, /<h1>Old/);
    assert.match(html, /data-walk-in/);
    assert.doesNotMatch(html, /<script>if/);
    // the policy: the page's own hash, the two files and the boot
    const policy = /content="([^"]*)"/.exec(html)[1];
    assert.equal(policy.match(/sha256-/g).length, 4);
    assert.deepEqual(openingPanelFaults(home), []);
    // every panel's link has words, for the search gates
    assert.doesNotMatch(html, /data-mf-panel[^>]*><img src="[^"]*" alt=""/);
  });

test('an order with no opening is left as composed', async () => {
  const dir = site();
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'order-'));
  assert.deepEqual(await placeOpening(dir, empty), []);
});
