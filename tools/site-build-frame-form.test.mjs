// The contact form in a browser: each wrong field says so beside itself,
// and the consent words link to the Privacy page.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { after, before, test } from 'node:test';
import { launchQa } from './lib/site-qa.mjs';
import { consentWords, contactBody }
  from './lib/site-build/pages/contact.mjs';

const both = (en, ar = `ع ${en}`) => ({ en, ar });
const w = Object.fromEntries(['name', 'email', 'message', 'product',
  'question', 'privacy', 'demo', 'enquiry', 'send', 'invalid', 'failed',
  'success'].map((k) => [k, both(k)]));
w.consent = both('Used as the Privacy page says.',
  'كما هو مبيّن في إشعار الخصوصية.');
const privacy = { key: 'privacy', name: 'Privacy', legal: true,
  files: { en: 'en/privacy.html', ar: 'ar/privacy.html' },
  copy: { text: { ar: { seoTitle: 'إشعار الخصوصية | س' } } } };
const en = { required: 'required', wrongName: 'Please enter your name.',
  wrongEmail: 'Please enter a full email address.',
  wrongMessage: 'Please write your message.', wrongConsent: 'Please tick.' };
// Arabic has only the approved "required": the held lines stay English
const ctx = { formKey: 'contact', contactForm: w, pages: [privacy],
  first: { groups: [{ product: both('A - B') }] },
  words: { en, ar: { ...en, required: 'مطلوب' } } };
const script = fs.readFileSync(new URL(
  './lib/site-build/pages/client/contact.js', import.meta.url), 'utf8');
const html = (lang) => `<!doctype html><html lang="${lang}"><body>${
  contactBody({ doc: { [lang]: { lead: [], sections: [] } } }, lang, ctx)
}<script>${script}</script></body></html>`;

let browser;
before(async () => { browser = await launchQa(); });
after(async () => browser.close());

const shown = (tab) => tab.$$eval('.ct-err', (all) => all
  .filter((p) => !p.hidden).map((p) => [p.id, p.textContent]));

test('each wrong field has its own words and the first takes focus',
  async () => {
    const tab = await browser.newPage();
    await tab.setContent(html('en'));
    await tab.fill('#f-name', 'Aisha');
    await tab.fill('#f-email', 'abc@');
    await tab.fill('#f-message', 'Hello');
    await tab.check('[name=consent]');
    await tab.click('button[type=submit]');
    assert.deepEqual(await shown(tab), [['e-email', en.wrongEmail]]);
    assert.equal(await tab.getAttribute('#f-email', 'aria-describedby'),
      'e-email');
    assert.equal(await tab.evaluate(() => document.activeElement.id),
      'f-email');
    assert.ok(await tab.isHidden('[data-state=invalid]'));
    await tab.fill('#f-email', 'a@b.ae');
    assert.deepEqual(await shown(tab), []);
    assert.equal(await tab.getAttribute('#f-email', 'aria-describedby'), null);
    await tab.fill('#f-name', '   ');
    await tab.uncheck('[name=consent]');
    await tab.click('button[type=submit]');
    assert.deepEqual((await shown(tab)).map(([id]) => id),
      ['e-name', 'e-consent']);
    await tab.close();
  });

test('the Arabic form speaks only approved words', async () => {
  const tab = await browser.newPage();
  await tab.setContent(html('ar'));
  await tab.click('button[type=submit]');
  assert.deepEqual(await shown(tab), [['e-name', 'مطلوب'],
    ['e-email', 'مطلوب: ع email'], ['e-message', 'مطلوب'],
    ['e-consent', 'مطلوب']]);
  await tab.close();
});

test('the words naming the Privacy page link to it, both languages', () => {
  assert.match(consentWords(w, 'en', ctx),
    /as <a href="\/en\/privacy\.html">the Privacy page<\/a> says/);
  assert.match(consentWords(w, 'ar', ctx),
    /<a href="\/ar\/privacy\.html">إشعار الخصوصية<\/a>/);
  assert.match(consentWords({ consent: both('I agree.') }, 'en', ctx),
    /I agree\. <a href="\/en\/privacy\.html">Privacy<\/a>/);
});
