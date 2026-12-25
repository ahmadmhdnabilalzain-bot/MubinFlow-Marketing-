// The home buttons read as the first screen's, matched by product and not
// by place: the two lists are in different orders.
import test from 'node:test';
import assert from 'node:assert/strict';
import { homeActions } from './lib/site-copy-fixed.mjs';

const f = { products: [
  { name: 'Suite - Books', kind: 'contact' },
  { name: 'Suite - Ads', kind: 'app' },
  { name: 'Suite - Plans', kind: 'contact' }] };
const said = (en) => ({ label: { en }, product: `Suite - ${en}` });
const screen = { actions: [said('Books'), said('Ads'), said('Plans')] };
const call = (to) => ({ destination: to, label: { en: 'old' } });
const home = { path: '/', callsToAction: [call('/contact?product=books'),
  call('/contact?product=plans'), call('client-app')] };

test('each home button takes its own product’s first-screen words', () => {
  const [p] = homeActions(f, [home], screen);
  assert.deepEqual(p.callsToAction.map((c) => c.label.en),
    ['Books', 'Plans', 'Ads']);
});

test('a page that is not home keeps its own words', () => {
  const other = { ...home, path: '/plans' };
  assert.equal(homeActions(f, [other], screen)[0], other);
});
