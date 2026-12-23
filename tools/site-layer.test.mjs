// The technical layer every build gets (LEDGER 4tc): a bare build
// fails the technical gates; after applyTechnicalLayer those gates
// pass; a second run changes nothing; JSON-LD survives the wrap.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { applyTechnicalLayer } from './lib/site-layer-apply.mjs';
import { ldScript, wrapLines } from './lib/site-layer.mjs';
import { checkSeoGeoDir } from './lib/seo-geo-gates.mjs';
import { NOW, ORIGIN, goodFiles, writeSite } from './lib/seo-geo-fixture.mjs';
import { PAGES, FAQ, EN_BLUF, AR_BLUF } from './lib/seo-geo-fixture-text.mjs';

const GATES = ['robots-bots', 'robots-assets', 'llms-present',
  'llms-curated', 'llms-dated', 'sitemap-clean', 'real-404', 'social-tags',
  'jsonld-valid', 'in-language', 'faq-schema', 'image-names',
  'org-complete', 'breadcrumbs', 'ld-visible', 'hreflang-pairs'];

function bare() {
  const f = goodFiles();
  for (const k of ['robots.txt', 'sitemap.xml', 'llms.txt',
    'llms-full.txt', '404.html']) delete f[k];
  for (const k of Object.keys(f)) {
    if (!k.endsWith('.html') || k === 'index.html') continue;
    f[k] = f[k].replace(/<meta (property|name)="(og|twitter):[^>]*>\n?/g, '')
      .replace(/<script type="application\/ld\+json">.*?<\/script>\n?/s, '')
      .replaceAll('example-studio-team-dubai.webp', 'IMG_4829.webp');
  }
  f['img/IMG_4829.webp'] = f['img/example-studio-team-dubai.webp'];
  delete f['img/example-studio-team-dubai.webp'];
  return f;
}

const spec = () => ({ origin: ORIGIN, now: '2026-12-01',
  name: 'Example Studio', brand: 'Example Studio',
  summary: 'Example Studio is a marketing company in Dubai.',
  facts: ['Example Studio serves businesses across the UAE.'],
  org: { name: 'Example Studio', logo: '/img/logo.svg', areaServed: 'AE',
    foundingDate: '2020-01-01', founder: { '@type': 'Person',
      name: 'Sara Example', sameAs: ['https://www.linkedin.com/in/sara'] },
    sameAs: ['https://www.linkedin.com/company/example-studio'],
    contactPoint: { '@type': 'ContactPoint', contactType: 'sales',
      telephone: '+971 4 000 0000' } },
  pages: ['en', 'ar'].flatMap((loc) => PAGES.map((pg) => ({
    path: `/${loc}/${pg.slug}`, lang: loc, title: pg[loc][0],
    description: (loc === 'en' ? EN_BLUF : AR_BLUF)(pg[loc][1]),
    image: '/img/IMG_4829.webp', core: true,
    home: pg.slug === '', homeLabel: loc === 'en' ? 'Home' : 'الرئيسية',
    alternates: [['en', `/en/${pg.slug}`], ['ar', `/ar/${pg.slug}`],
      ['x-default', `/en/${pg.slug}`]],
    faq: pg.key === 'seo' ? FAQ[loc] : undefined,
    crumbs: pg.slug ? [['Home', `/${loc}/`], [pg[loc][1],
      `/${loc}/${pg.slug}`]] : undefined }))) });

const technical = (r) => r.problems.filter((p) => GATES.includes(p.gate));
const check = (dir) => checkSeoGeoDir(dir, { origin: ORIGIN,
  config: { now: NOW } });

test('a bare build fails the technical gates', () => {
  const r = check(writeSite(bare()));
  const failed = new Set(technical(r).map((p) => p.gate));
  for (const g of ['robots-bots', 'llms-present', 'sitemap-clean',
    'real-404', 'social-tags', 'jsonld-valid', 'image-names']) {
    assert.ok(failed.has(g), `${g} should fail on a bare build`);
  }
});

test('after the layer, the technical gates pass', () => {
  const dir = writeSite(bare());
  const did = applyTechnicalLayer(dir, spec());
  assert.ok(did.files.includes('robots.txt'));
  assert.ok(did.renamed.length > 0, 'the generic picture was renamed');
  assert.deepEqual(technical(check(dir)).map((p) => `${p.gate}: ${p
    .where}: ${p.message}`), []);
});

test('a second run changes nothing', () => {
  const dir = writeSite(bare());
  applyTechnicalLayer(dir, spec());
  const before = fs.readFileSync(path.join(dir, 'en/about/index.html'));
  const again = applyTechnicalLayer(dir, spec());
  assert.deepEqual([again.files, again.pages], [[], []]);
  assert.deepEqual(fs.readFileSync(path.join(dir, 'en/about/index.html')),
    before);
});

test('wrapping never cuts a JSON-LD string', () => {
  const long = 'word '.repeat(60).trim();
  const html = wrapLines(`<p>${long}</p>\n${ldScript([{ name: long }])}`);
  const js = /<script[^>]*>(.*?)<\/script>/s.exec(html)[1];
  assert.equal(JSON.parse(js)['@graph'][0].name, long);
  assert.ok(html.split('\n').slice(0, -1).every((l) => l.length <= 80));
});

test('nothing is invented: missing facts stay missing', () => {
  const s = spec();
  s.org = { name: 'Example Studio' };
  const dir = writeSite(bare());
  applyTechnicalLayer(dir, s);
  const html = fs.readFileSync(path.join(dir, 'en/index.html'), 'utf8');
  assert.ok(!/foundingDate|"founder"|telephone/.test(html));
  const r = check(dir);
  assert.ok(r.problems.some((p) => p.gate === 'org-complete'));
});

test('wrapLines never breaks a quoted CSS string or a url() (W-WEB-FIX-SITE)',
  () => {
    const pad = 'a'.repeat(60);
    const css = `<style>.x{font-family:${pad},"Helvetica Neue",sans-serif;`
      + `background:url(data:image/svg+xml;utf8,<svg xmlns='http://x' `
      + `width='1'></svg>) no-repeat;content:"two words here"}</style>`;
    const out = wrapLines(`<p>${pad} ${pad}</p>\n${css}`);
    assert.ok(out.includes('"Helvetica Neue"'), out);
    assert.ok(out.includes('content:"two words here"'));
    assert.ok(out.includes('<svg xmlns=\'http://x\' width=\'1\'></svg>'));
    // prose outside a style still wraps at spaces
    assert.match(out, /^<p>a{60}\na{60}<\/p>/);
    assert.equal(out.replace(/\n/g, ' '), `<p>${pad} ${pad}</p> ${css}`);
  });
