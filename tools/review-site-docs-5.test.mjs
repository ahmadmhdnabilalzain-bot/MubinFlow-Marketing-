// The Arabic page headline may move to the plural, and nothing else.
import test from 'node:test';
import assert from 'node:assert/strict';
import { guardFaults } from './lib/site-guard.mjs';
import { headlineFaults } from './lib/site-headline.mjs';
import { madeSiteDocs, madeSiteOrder } from './lib/made-site.mjs';

const SIGNED = 'شاهد أنظمة أعمال متكاملة مبنية للعمل الذي تؤديه.';
const made = await madeSiteOrder();
const COPY = (await madeSiteDocs(made.order))['website-copy'];
const PLURAL = 'شاهدوا أنظمة أعمال متكاملة مبنية للعمل الذي تؤدونه.';
const said = (h1) => headlineFaults(SIGNED, `# ${h1}\n\nنص`)
  .map((f) => f.fault).join();

test('the plural of the signed headline is accepted', () => {
  assert.equal(said(PLURAL), '');
});

test('the one-person line is refused on the page', () => {
  assert.match(said(SIGNED), /one person/);
  assert.match(said(PLURAL.replace('شاهدوا', 'شاهد')), /one person/);
});

test('another headline is refused', () => {
  for (const h1 of ['اشتروا أفضل الأنظمة اليوم.', `${PLURAL} الآن`,
    PLURAL.replace('متكاملة', 'رخيصة'),
    PLURAL.replace('أعمال', 'أعمالكم رائعون')]) {
    assert.match(said(h1), /signed headline/, h1);
  }
});

test('the guard holds the Arabic home headline to it', () => {
  const doc = structuredClone(COPY);
  const home = doc.body.pages.find((p) => p.path === '/');
  home.text.ar.body = home.text.ar.body.replace(/^# .*/, '# اشتروا الآن.');
  assert.match(guardFaults(made.order, 'website-copy', doc).join(),
    /signed headline/);
});
