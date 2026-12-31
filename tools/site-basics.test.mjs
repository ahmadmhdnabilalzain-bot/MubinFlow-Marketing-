// LEDGER 4nj: the own-site search basics checker reads a built site
// and fails on each missing basic. Every case builds the good site
// (tools/lib/site-fixture.mjs) and breaks one thing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkSiteBasics } from './lib/site-basics.mjs';
import { readPage } from './lib/site-page.mjs';
import { makeSite, ORIGIN, pageHtml } from './lib/site-fixture.mjs';
import { main } from './site-basics.mjs';

const check = (root) => checkSiteBasics({ root, origin: ORIGIN });
const broken = (mut) => {
  const root = makeSite();
  mut(root, (f, fn) => {
    const p = path.join(root, f);
    fs.writeFileSync(p, fn(fs.readFileSync(p, 'utf8')));
  });
  return check(root);
};
const has = (p, s) => assert.ok(p.some((x) => x.includes(s)),
  `${s} in ${JSON.stringify(p)}`);

test('a correct bilingual build passes', () => {
  assert.deepEqual(check(makeSite()), []);
});

test('a page with no title, description or canonical fails', () => {
  const p = broken((r, ed) => ed('index.html', (h) => h
    .replace(/<title>.*<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace(/<link rel="canonical"[^>]*>/, '')));
  has(p, 'no title'); has(p, 'no meta description'); has(p, 'no canonical');
});

test('a title or description of any length passes: aims (4za)', () => {
  const p = broken((r, ed) => ed('index.html', (h) => h
    .replace(/<title>.*<\/title>/, '<title>Hi</title>')
    .replace(/(name="description" content=")[^"]*/, '$1short')));
  assert.deepEqual(p.filter((x) => /title|description/.test(x)), []);
});

test('a relative or off-site canonical fails', () => {
  has(broken((r, ed) => ed('index.html', (h) =>
    h.replace(`href="${ORIGIN}/"`, 'href="/"'))), 'not an absolute');
});

test('an Arabic page not rtl, or with no lang, fails', () => {
  has(broken((r, ed) => ed('ar/index.html', (h) =>
    h.replace('dir="rtl"', 'dir="ltr"'))), 'Arabic page not rtl');
  has(broken((r, ed) => ed('index.html', (h) =>
    h.replace('lang="en" ', ''))), 'no lang');
});

test('zero or two h1 headings fail', () => {
  has(broken((r, ed) => ed('index.html', (h) =>
    h.replace(/<h1>.*?<\/h1>/, ''))), '0 h1');
  has(broken((r, ed) => ed('index.html', (h) =>
    h.replace('<p>', '<h1>b</h1><p>'))), '2 h1');
});

test('hreflang: a missing ar, a missing return, no self fail', () => {
  has(broken((r, ed) => ed('index.html', (h) =>
    h.replace(/<link rel="alternate" hreflang="ar"[^>]*>/, ''))),
  'hreflang lacks ar');
  has(broken((r, ed) => ed('ar/index.html', (h) => h
    .replace(/<link rel="alternate" hreflang="en"[^>]*>/, ''))),
  'hreflang lacks en');
  has(broken((r, ed) => ed('index.html', (h) =>
    h.replace(/<link rel="alternate" hreflang="x-default"[^>]*>/, ''))),
  'lacks x-default');
  has(broken((r, ed) => ed('index.html', (h) => h.replace(
    `hreflang="ar" href="${ORIGIN}/ar/"`,
    `hreflang="ar" href="${ORIGIN}/nowhere/"`))), 'not a page');
});

test('no Organization or WebSite markup, or bad JSON-LD, fails', () => {
  const p = broken((r) => {
    for (const f of ['index.html', 'ar/index.html']) {
      const x = path.join(r, f);
      fs.writeFileSync(x, fs.readFileSync(x, 'utf8').replace(
        /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
        '<script type="application/ld+json">{bad</script>'));
    }
  });
  has(p, 'no Organization'); has(p, 'no WebSite');
  has(p, 'JSON-LD does not parse');
});

test('robots and sitemap faults fail', () => {
  has(broken((r) => fs.rmSync(path.join(r, 'robots.txt'))),
    'no robots.txt');
  has(broken((r) => fs.writeFileSync(path.join(r, 'robots.txt'),
    'User-agent: *\nDisallow: /\n')), 'blocks everything');
  has(broken((r) => fs.writeFileSync(path.join(r, 'robots.txt'),
    'User-agent: *\nAllow: /\n')), 'names no sitemap');
  has(broken((r) => fs.rmSync(path.join(r, 'sitemap.xml'))),
    'no sitemap.xml');
  has(broken((r) => fs.writeFileSync(path.join(r, 'sitemap.xml'),
    `<urlset><url><loc>${ORIGIN}/</loc></url></urlset>`)),
  'ar/: not in sitemap.xml');
});

test('no llms.txt fails; a noindex page need not be mapped', () => {
  has(broken((r) => fs.rmSync(path.join(r, 'llms.txt'))), 'no llms.txt');
  const root = makeSite();
  fs.mkdirSync(path.join(root, 'thanks'));
  fs.writeFileSync(path.join(root, 'thanks/index.html'),
    pageHtml('en', 'thanks/', 'Thank you for your message to us')
      .replace('<meta name="viewport"', '<meta name="robots" '
        + 'content="noindex"><meta name="viewport"')
      .replace(/<link rel="alternate"[^>]*>/g, ''));
  assert.deepEqual(check(root), []);
});

test('an empty folder fails; the page reader reads the facts', () => {
  const empty = fs.mkdtempSync(path.join(path.dirname(makeSite()), 'e-'));
  has(check(empty), 'no HTML pages');
  const p = readPage(pageHtml('en', '', 'A title of a fine length'));
  assert.equal(p.lang, 'en');
  assert.equal(p.alternates.length, 3);
  assert.equal(p.ld.length, 2);
});

test('the command line exits 0 on pass, 1 on a fault, 2 on usage', () => {
  const log = console.log; console.log = () => {};
  try {
    const root = makeSite();
    assert.equal(main([root, '--origin', ORIGIN]), 0);
    fs.rmSync(path.join(root, 'llms.txt'));
    assert.equal(main([root, '--origin', ORIGIN, '--json']), 1);
    console.error = () => {};
    assert.equal(main([root]), 2);
  } finally { console.log = log; }
});
