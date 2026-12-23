// The inner pages' new shapes keep every word: the Vision's first
// sentence large, each product ruled off, the form before the questions
// with a drawn consent box, one button for one call, a label per screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { aboutBody } from './lib/site-build/pages/about.mjs';
import { contactBody } from './lib/site-build/pages/contact.mjs';
import { productBody } from './lib/site-build/pages/product.mjs';
import { sitePlanOf } from './lib/site-build/inputs.mjs';
import { stageOf } from './lib/site-build/stage-words.mjs';
import { briefFixture, pagesCopyFixture } from
  './fixtures/site-pages-copy.mjs';

const textOf = (html) => html.replace(/<[^>]*>/g, ' ')
  .replace(/\s+/g, ' ');
const count = (s, part) => s.split(part).length - 1;
const name = 'MubinFlow - Marketing';
const AIM = 'We aim high. That aim shapes us.';
const PRODUCTS = `${name} does one thing. It stays. ${name} does two.`;

test('About keeps its words in their new shapes', () => {
  const sec = (h, p) => [{ k: 'h2', t: h }, { k: 'p', t: p }];
  const ctx = { first: { groups: [{ product: { en: name },
    screens: ['a'], note: { en: 'Demo' } }] },
  screens: { a: { src: 'a.png', w: 16, h: 10 } } };
  const html = aboutBody({ copy: { callsToAction: [] }, doc: { en: {
    lead: [{ k: 'h1', t: 'About' }],
    sections: [sec('Two', PRODUCTS), sec('Vision', AIM)] } } }, 'en', ctx,
  () => '');
  assert.match(html, /class="ab-first">We aim high\.</);
  assert.match(html, /class="ab-rest">That aim shapes us\.</);
  assert.equal(count(html, 'class="ab-named"'), 2);
  assert.ok(textOf(html).includes(PRODUCTS));
  assert.equal(count(html, 'class="pp-demo">Demo<'), 1);
});

const WORDS = Object.fromEntries(['name', 'email', 'demo', 'question',
  'enquiry', 'privacy', 'message', 'consent', 'send', 'success', 'invalid',
  'failed', 'product'].map((k) => [k, { en: k }]));

test('About: what follows the Vision is read at body size', () => {
  const sec = (h, p) => [{ k: 'h2', t: h }, { k: 'p', t: p }];
  const ctx = { first: { groups: [{ product: { en: name },
    screens: ['a'], note: { en: 'Demo' } }] },
  screens: { a: { src: 'a.png', w: 16, h: 10 } } };
  const html = aboutBody({ copy: { callsToAction: [] }, doc: { en: {
    lead: [{ k: 'h1', t: 'About' }], sections: [sec('Two', PRODUCTS),
      sec('Vision', AIM), sec('Our founder', 'She began it. She leads.')] } } },
  'en', ctx, () => '');
  assert.match(html, /class="ab-first">We aim high\.</);
  assert.equal(count(html, 'class="ab-first"'), 1);
  assert.match(html, /class="ab-note">\s*<h2>Our founder<\/h2>\s*<p>She began/);
});

test('Contact: intro, then the form, then each question', () => {
  const sec = [{ k: 'h2', t: 'Why?' }, { k: 'p', t: 'So.' }];
  const html = contactBody({ doc: { en: { lead: [{ k: 'h1', t: 'Hi' }],
    sections: [sec, sec] } } }, 'en', { contactForm: WORDS, formKey: 'c',
    first: { groups: [] } });
  assert.ok(html.indexOf('ct-say') < html.indexOf('<form'));
  assert.ok(html.indexOf('</form>') < html.indexOf('ct-more'));
  assert.equal(count(html, 'class="ct-q"'), 2);
  assert.match(html, /class="ct-box"><input type="checkbox"[^>]*><i><\/i>/);
});

test('a product page: one button a call, a label under each stand', () => {
  const copy = pagesCopyFixture();
  const { pages } = sitePlanOf(briefFixture(), copy);
  const ids = ['broker-home', 'client-claims', 'company-fleet',
    'company-medical'];
  const first = stageOf(copy, { pages,
    assets: [{ id: 'mk', product: 'MubinFlow - Marketing' }],
    concept: { screenIds: [...ids, 'mk'], motion: ids.join(', ') } });
  const page = pages.find((p) => p.key === 'insurance-brokers');
  const calls = page.copy.callsToAction;
  page.copy.callsToAction = [...calls, ...calls];
  const screens = Object.fromEntries(ids.map((id) => [id,
    { src: `${id}.png`, w: 16, h: 10 }]));
  const html = productBody(page, 'en', { pages, first, screens }, () => '/x');
  assert.equal(count(html, 'class="btn"'), 2 * calls.length);
  assert.equal(count(html, 'class="pp-demo"'),
    1 + page.doc.en.sections.length);
});
