import test from 'node:test';
import assert from 'node:assert/strict';
import { checkAssets, width } from './check-google-assets.mjs';

const make = (n, len) => Array.from({ length: n }, (_, i) => (
  { text: `${'x'.repeat(len - 2)}${String(i).padStart(2, '0')}` }));
const good = () => ({
  rsa: { headlines: make(15, 28), descriptions: make(4, 80),
    paths: ['tiles', 'dubai'] },
  sitelinks: ['Showroom', 'Quote', 'Offers', 'Contact', 'About', 'Blog'],
  callouts: ['Free delivery', 'Open Fridays'] });

test('a full set passes with no errors', () => {
  const r = checkAssets(good());
  assert.equal(r.ok, true);
  assert.deepEqual(r.errors, []);
});

test('a 31-character headline and a short sitelink list are flagged', () => {
  const g = good();
  g.rsa.headlines[0] = { text: 'y'.repeat(31) };
  g.sitelinks = ['One', 'Two'];
  const r = checkAssets(g);
  assert.equal(r.ok, false);
  assert.ok(r.errors[0].startsWith('headline over 30'));
  assert.ok(r.warnings.some((w) => w.includes('only 2 sitelinks')));
});

test('edge: Arabic counts one per letter; Chinese counts two', () => {
  assert.equal(width('مرحبا'), 5);
  assert.equal(width('你好'), 4);
  const g = good();
  g.rsa.headlines[1] = { text: '你'.repeat(16) };
  assert.ok(checkAssets(g).errors.some((e) => e.includes('over 30')));
});

test('edge: a single pin warns; duplicates and counts fail', () => {
  const g = good();
  g.rsa.headlines[0].pin = 1;
  g.rsa.headlines[2] = { text: g.rsa.headlines[1].text.toUpperCase() };
  g.rsa.descriptions = g.rsa.descriptions.slice(0, 1);
  const r = checkAssets(g);
  assert.ok(r.warnings.some((w) => w.includes('one pin')));
  assert.ok(r.errors.some((e) => e.includes('duplicated')));
  assert.ok(r.errors.some((e) => e.includes('needs 2 descriptions')));
});
