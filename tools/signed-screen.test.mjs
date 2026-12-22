import assert from 'node:assert/strict';
import test from 'node:test';
import { answerBlockFaults } from './lib/answer-block-gate.mjs';
import { bluf } from './lib/seo-geo-g-content.mjs';
import { readSeoPage } from './lib/seo-geo-page.mjs';
import { signedScreenOf } from './lib/signed-screen.mjs';

const headline = 'See complete business systems built for your work.';
const lead = 'One short signed line about the two products.';
const concept = { headline: `${headline} / عنوان`, message: lead };
const first = { headline: { en: headline }, lead: { en: lead } };
const signed = signedScreenOf(concept, first);
const block = 'word '.repeat(45).trim();
const page = ({ h1 = headline, said = lead, what = block, body = 'p-home' }
= {}) => `<html><body class="${body}"><main><h1>${h1}</h1><p>${said}</p>${
  what === null ? '' : `<h2>What it is</h2><p>${what}</p>`}</main></body>`;
const site = (html, url = 'https://x.ae/en/') => ({ config: {
  signedScreen: signed }, pages: [{ url, p: readSeoPage(html), html,
  noindex: false }] });
const both = (html, url) => [answerBlockFaults(html, false, signed),
  bluf(site(html, url))].map((f) => f.length);

test('the signed first screen passes both gates', () => {
  assert.deepEqual(both(page()), [0, 0]);
});

test('anything short of the ruling is refused by both gates', () => {
  for (const html of [page({ what: null }), page({ what: 'too short' }),
    page({ h1: `${headline} Now.` }), page({ said: 'Another lead.' })]) {
    assert.ok(both(html).every((n) => n > 0), html);
  }
  assert.ok(both(page({ body: 'p-about' }), 'https://x.ae/en/about')
    .every((n) => n > 0));
});

test('words that are not the concept’s own are not signed', () => {
  assert.deepEqual(signedScreenOf(concept, { ...first,
    lead: { en: 'Changed.' } }), []);
});
