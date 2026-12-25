// The headline of a real page is sized by the face that page is set in.
import test from 'node:test';
import assert from 'node:assert/strict';
import { renderPage } from './lib/site-build/render.mjs';
import { themeOf } from './lib/site-build/theme.mjs';
import { uiWords } from './lib/site-build/ui-words.mjs';

const group = (name) => ({ product: { en: name, ar: name }, live: { ar: 'x' },
  note: { ar: 'x' }, action: { ar: 'x' }, screens: [] });
const page = { key: 'home', name: 'Home', copy: {
  callsToAction: [], text: Object.fromEntries(
  ['en', 'ar'].map((l) => [l, { seoTitle: 't', seoDescription: 'd' }])) },
files: { en: 'en/index.html', ar: 'ar/index.html' },
doc: Object.fromEntries(['en', 'ar'].map((l) => [l, { sections: [],
  footer: [], lead: [{ k: 'h1', t: 'أنظمة أعمال متكاملة' },
    { k: 'p', t: 'x' }] }])) };

const headOf = async (lang, direction) => {
  const html = renderPage(page, lang, { sections: [] }, { pages: [page],
    languages: ['en', 'ar'], brand: 'B', screens: {}, stories: {},
    theme: themeOf(['112233', 'ffcc00']), words: await uiWords('B'),
    first: { groups: [group('One'), group('Two')] }, direction });
  return /<section class="hero st" style="([^"]*)"/.exec(html)[1];
};

test('a built page in the wide Arabic face sizes its headline for it',
  async () => {
    assert.match(await headOf('ar', 'cinematic'), /--wide:1\.2/);
    for (const [lang, direction] of [['ar', 'precision'], ['ar',
      'editorial'], ['en', 'precision'], ['en', 'editorial'], ['en',
      'cinematic']]) {
      assert.doesNotMatch(await headOf(lang, direction), /--wide/,
        `${lang} ${direction}`);
    }
  });
