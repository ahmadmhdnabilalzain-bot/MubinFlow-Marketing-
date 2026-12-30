// LEDGER 5bf: an order in one language builds pages in that language
// only: addresses, front door, menu, switcher, direction, search data
// and the 404 page follow the answer.
import './lib/own-site-live.mjs';
import { FROZEN } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildSite } from './lib/site-build/maker.mjs';
import { docOf, sitePlanOf } from './lib/site-build/inputs.mjs';
import { targets } from './lib/site-build/compose.mjs';
import { setup } from './lib/site-build-setup.mjs';

const NAMES = { ar: 'Modern Standard Arabic', en: 'English' };

async function built(lang) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `one-${lang}-`));
  const d = setup(dir);
  const file = path.join(dir, 'docs', 'website-brief.json');
  const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
  doc.body.languages = { languages: [NAMES[lang]],
    defaultLanguage: NAMES[lang] };
  fs.writeFileSync(file, JSON.stringify(doc));
  const r = await buildSite({ ...d, origin: 'https://example.ae' });
  assert.deepEqual(r.faults ?? [], []);
  const at = (f) => path.join(d.out, f);
  const html = (f) => fs.readFileSync(at(f), 'utf8');
  return { at, html };
}

for (const [lang, other] of [['ar', 'en'], ['en', 'ar']]) {
  test(`5bf: an ${lang} only order builds no ${other} page`, async () => {
    const { at, html } = await built(lang);
    assert.ok(fs.existsSync(at(`${lang}/index.html`)));
    assert.equal(fs.existsSync(at(other)), false);
    assert.match(html('_redirects'), new RegExp(`^/ /${lang}/ 301`));
    const home = html(`${lang}/index.html`);
    assert.match(home, new RegExp(`<html lang="${lang}"`));
    if (lang === 'ar') assert.match(home, /dir="rtl"/);
    assert.doesNotMatch(home, new RegExp(`hreflang="${other}"`));
    assert.doesNotMatch(home, new RegExp(`href="/${other}/`));
    assert.doesNotMatch(home, /class="lang"/);
    assert.doesNotMatch(html('404.html'), new RegExp(`href="/${other}/`));
    assert.doesNotMatch(html('sitemap.xml'), new RegExp(`/${other}/`));
  });
}

test("5bf: replay, the owner's order plans as before, both languages",
  () => {
    const order = JSON.parse(fs.readFileSync(
      new URL(`../${FROZEN}/order.json`, import.meta.url)));
    const plan = sitePlanOf(docOf(order, 'website-brief'),
      docOf(order, 'website-copy'));
    assert.deepEqual(plan.faults, []);
    assert.deepEqual(plan.languages, ['en', 'ar']);
    const keys = ['index', 'insurance-brokers', 'marketing', 'about',
      'contact', 'privacy', 'terms'];
    assert.deepEqual(targets(plan).map((t) => t.file), keys.flatMap((k) =>
      [`en/${k}.html`, `ar/${k}.html`]));
  });
