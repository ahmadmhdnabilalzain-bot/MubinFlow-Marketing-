// A line held in English on an Arabic page (4wa) is marked as English: one
// script, so not a mixed paragraph. A mixed one is still refused.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mixedCopy } from './lib/seo-geo-g-intl.mjs';
import { readSeoPage } from './lib/seo-geo-page.mjs';

const site = (body) => {
  const html = '<html lang="ar" dir="rtl"><head><title>x</title></head>'
    + `<body><main>${body}</main></body></html>`;
  const url = '/ar/contact.html';
  return { config: {}, pages: [{ url, path: url, p: readSeoPage(html) }] };
};

test('a paragraph declared English with no Arabic is not mixed', () => {
  assert.deepEqual(mixedCopy(site('<p lang="en" dir="ltr" hidden>Please do '
    + 'not send a card number here.</p>')), []);
});

test('an unmarked English paragraph on an Arabic page is mixed', () => {
  assert.equal(mixedCopy(site('<p>Please do not send a card number.</p>'))
    .length, 1);
});

test('a paragraph marked English that holds Arabic is still mixed', () => {
  assert.equal(mixedCopy(site('<p lang="en">Please do not send خدمة جيدة '
    + 'here today</p>')).length, 1);
});
