// The page builder reads the signed text under the rules it was signed
// under (22 December: two stops on words our seats had approved).
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLIENT_APP, destinationOf, isClientApp } from './lib/site-cta.mjs';
import { linkOf } from './lib/site-build/render.mjs';
import { clickEvent } from './lib/site-build/pages/clicks.mjs';
import { wordFaults } from './lib/site-build/pages/words.mjs';

const app = { kind: 'app', short: 'Marketing' };
const ctx = { pages: [], clientApp: 'https://app.example/start' };

test('the app button works whether its address is given or not', () => {
  const given = destinationOf(app, { app: { setting: 'SITE_APP_URL' } });
  assert.notEqual(given, CLIENT_APP);
  for (const d of [given, CLIENT_APP]) {
    assert.ok(isClientApp(d));
    assert.equal(linkOf(d, 'en', ctx), ctx.clientApp);
    assert.equal(linkOf(d, 'en', { pages: [] }), '#client-app-pending');
    assert.equal(clickEvent({ name: 'X - Marketing' },
      { events: [{ event: 'marketing_start_clicked' }] }, d),
    'marketing_start_clicked');
  }
  assert.equal(linkOf('client-application', 'en', ctx), null);
});

test('a quote the product sends is not a price of ours', () => {
  const page = { name: 'P', copy: { text: {
    en: { body: 'Compare quotes.' }, ar: { body:
    'يرسل الفريق رابطًا لعرض سعر التأمين، ويقارن عروض الأسعار.' } } } };
  assert.deepEqual(wordFaults(page, { quotes: true }), []);
  assert.ok(wordFaults(page, {}).length > 0, 'not listed: refused');
  const ours = { name: 'P', copy: { text: {
    ar: { body: 'أسعارنا أقل' } } } };
  assert.ok(wordFaults(ours, { quotes: true }).length > 0);
});
