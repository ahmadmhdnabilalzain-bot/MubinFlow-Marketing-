// The frame of a built site, each fault an independent review found: the
// legal page's reading column, product names, the phone menu, the footer,
// the 404 page, the questions' heading and the share cards.
import assert from 'node:assert/strict';
import { FACES } from './fixtures/typeface.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { launchQa } from './lib/site-qa.mjs';
import { legalPageBody } from './lib/site-build/pages/legal-page.mjs';
import { headedFaq } from './lib/site-build/pages/index.mjs';
import { withMenu } from './lib/site-build/menu.mjs';
import { keepNames, nameLines, unheld } from './lib/site-build/names.mjs';
import { notFoundPage } from './lib/site-build/not-found.mjs';
import { CARD, cardFile, cardHtml, drawCards, screenOf, shareOf }
  from './lib/site-build/share.mjs';
import { headTags } from './lib/site-layer.mjs';
import { answerBlockFaults } from './lib/answer-block-gate.mjs';

const read = (f) => fs.readFileSync(new URL(`lib/site-build/${f}`,
  import.meta.url), 'utf8');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'frame-'));
let browser;
before(async () => { browser = await launchQa(); });
after(async () => {
  await browser.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

const doc = (body, css = '', lang = 'en') => `<!doctype html><html lang="${
  lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8">`
  + '<meta name="viewport" content="width=device-width,initial-scale=1">'
  + '<style>:root{--line:#555;--body:#ccc;--muted:#aaa;--ink:#fff;'
  + `--bg:#111;--accent:#fc0}${css}</style></head><body>${body}</body></html>`;

async function open(html, width = 390, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 },
    ...opts });
  const tab = await ctx.newPage();
  const file = path.join(dir, `p${Math.random().toString(36).slice(2)}.html`);
  fs.writeFileSync(file, html);
  await tab.goto(`file://${file}`);
  return tab;
}

// rules of the kind a design system writes for its marketing sections
const HOSTILE = '.prose{max-inline-size:60ch}.sec{padding:64px}'
  + '.sec .prose h2{font-size:3rem}.wrap{max-inline-size:40ch}'
  + '.words{inline-size:8em}';
const text = 'We keep what you send us so that we can answer you. '.repeat(9);
const sections = ['Who we are', 'What we collect', 'Your rights']
  .map((t) => [{ k: 'h2', t }, { k: 'p', t: text }]);
const legal = { doc: { en: { lead: [{ k: 'h1', t: 'Privacy policy' }],
  sections } } };

test('the legal column holds about 68 characters on wide screens', async () => {
  const html = doc(legalPageBody(legal, 'en'), read('base.css')
    + read('pages/frame.css') + read('pages/legal-page.css') + HOSTILE);
  for (const width of [1280, 1440, 1920]) {
    const tab = await open(html, width);
    const m = await tab.evaluate(() => {
      const box = (s) => document.querySelector(s).getBoundingClientRect();
      return { p: box('.lg-text:not(.lg-lead) p').width,
        toc: box('.toc'), col: box('.lg-text:not(.lg-lead)') };
    });
    assert.ok(m.p >= 560 && m.p <= 800, `${width}: ${m.p}`);
    assert.ok(m.toc.right < m.col.left, `${width}: contents beside`);
    await tab.context().close();
  }
});

const NAME = 'MubinFlow - Insurance Brokers';
/** The words of each line a name is set on. */
const linesOf = (tab, id) => tab.evaluate((i) => {
  const walk = document.createTreeWalker(document.getElementById(i),
    NodeFilter.SHOW_TEXT);
  const rows = new Map();
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    for (const m of n.data.matchAll(/\S+/g)) {
      const r = document.createRange();
      r.setStart(n, m.index);
      r.setEnd(n, m.index + m[0].length);
      const top = Math.round(r.getBoundingClientRect().top / 8);
      rows.set(top, [...(rows.get(top) ?? []), m[0]]);
    }
  }
  return [...rows.values()].map((w) => w.join(' '));
}, id);

test('a product name moves whole, else breaks after its dash', async () => {
  const at = (id, size, words) => `<p id="${id}" style="font:${size}px `
    + `sans-serif;margin:20px">${words}${nameLines(NAME)}</p>`;
  const html = (lang) => doc(at('run', 18, 'Ask us for a demo of ')
    + at('big', 30, ''), read('base.css'), lang);
  for (const [width, lang] of [[320, 'en'], [390, 'en'], [390, 'ar']]) {
    const tab = await open(html(lang), width);
    const run = await linesOf(tab, 'run');
    assert.ok(run.includes(NAME), `${width}: ${run.join(' / ')}`);
    assert.deepEqual(await linesOf(tab, 'big'),
      ['MubinFlow -', 'Insurance Brokers'], `${width} ${lang}`);
    assert.ok(await tab.evaluate(() => document.documentElement.scrollWidth
      <= innerWidth), `${width}: no sideways scroll`);
    await tab.context().close();
  }
});

test('a name in a question is held, and reads back as written', () => {
  const html = `<summary><span class="q">About ${NAME}?</span></summary>`;
  const held = keepNames(html, [NAME]);
  assert.match(held, /class="nm"/);
  assert.equal(unheld(held), html);
  assert.equal(keepNames(`<summary>${NAME}</summary>`, [NAME]),
    `<summary>${NAME}</summary>`);
});

const MENU = '<header class="top"><div class="wrap"><button type="button" '
  + 'class="menu" popovertarget="site-menu">Menu</button>\n<nav class="nav" '
  + 'id="site-menu" popover aria-label="Pages">\n<a href="/p.html#far">'
  + 'Products</a>\n</nav></div></header><p id="far" style="margin-top:2000px">'
  + 'here</p>';

test('a link pressed in the phone menu closes it, scripts or not', async () => {
  const page = doc(MENU.replace('/p.html', ''), read('base.css'));
  const out = withMenu(`${page}`, dir, '/p.html');
  assert.match(out, /script-src 'sha256-/);
  assert.equal(withMenu(doc('<p>x</p>'), dir, '/p.html'), doc('<p>x</p>'));
  const code = fs.readFileSync(path.join(dir, 'mf-menu.js'), 'utf8');
  for (const js of [true, false]) {
    const tab = await open(page.replace('</body>', js
      ? `<script>${code}</script></body>` : '</body>'), 390,
    { javaScriptEnabled: js, reducedMotion: 'reduce' });
    await tab.click('.menu');
    assert.ok(await tab.isVisible('#site-menu'));
    await tab.click('#site-menu a');
    assert.equal(await tab.isVisible('#site-menu'), !js);
    if (!js) await tab.keyboard.press('Escape');
    assert.equal(await tab.isVisible('#site-menu'), false);
    await tab.context().close();
  }
});

const FOOT = '<footer class="foot"><div class="wrap"><nav class="nav"><a>'
  + 'Privacy</a></nav><p>One line</p><p>Two</p></div></footer>';

test('the footer is one layout on every page, the home too', async () => {
  const tab = await open(doc(FOOT, read('base.css')), 1280);
  const [nav, p] = await tab.evaluate(() => ['.foot .nav', '.foot p']
    .map((s) => document.querySelector(s).getBoundingClientRect().toJSON()));
  assert.ok(nav.left > 640 && p.left < 100, `${nav.left} ${p.left}`);
  assert.doesNotMatch(read('pages/frame.css'), /\.foot/);
  await tab.context().close();
});

const ctx404 = () => {
  const page = (key, name, titleAr) => ({ key, name,
    files: { en: `en/${key}.html`, ar: `ar/${key}.html` },
    copy: { text: { ar: { seoTitle: titleAr } } },
    doc: { en: { footer: ['Foot'] } } });
  return { typeface: FACES, brand: 'Brand', languages: ['en', 'ar'],
    formKey: 'contact',
    pages: [page('home', 'Home', 'الرئيسية'),
      page('contact', 'Contact', 'اتصال')],
    theme: { bg: '#111', ink: '#fff', accent: '#fc0' },
    first: { menu: [{ to: '/', en: 'Home', ar: 'الرئيسية' },
      { to: '/contact', en: 'Contact us', ar: 'تواصلوا معنا' }],
    groups: [] },
    words: { en: { skip: 'Skip', menu: 'Menu', pages: 'Pages',
      other: 'العربية', notFoundTitle: 'This page is not here',
      notFoundText: 'Carry on.' },
    ar: { other: 'English', notFoundTitle: 'This page is not here',
      notFoundText: 'Carry on.' } } };
};

test('the 404 page is the site\'s own, naming both ways home', () => {
  const html = notFoundPage(ctx404());
  assert.match(html, /<header class="top">[\s\S]*<footer class="foot">/);
  assert.match(html, /<h1>This page is not here<\/h1>/);
  const ar = /<div class="nf-say[^"]*" lang="ar"[\s\S]*?<\/div>\n<\/div>/
    .exec(html)[0];
  for (const [href, name] of [['/ar/home.html', 'الرئيسية'],
    ['/ar/contact.html', 'تواصلوا معنا']]) {
    assert.ok(ar.includes(`href="${href}">${name}</a>`), name);
  }
  // no approved Arabic sentence: none shown, and no English in its place,
  // and the two links stand as a quiet row, not an empty column
  assert.doesNotMatch(ar, /<h2>|<p>|class="btn/);
  assert.match(html, /<div class="nf-say nf-quiet" lang="ar"/);
  assert.match(html, />Contact us<\/a>/);
  const approved = ctx404();
  approved.words.ar.notFoundTitle = 'هذه الصفحة غير موجودة';
  const two = notFoundPage(approved);
  assert.match(two, /<h2>هذه الصفحة/);
  assert.doesNotMatch(two, /class="nf-say nf-quiet"/);
});

const fontFile = (f) => fs.readFileSync(new URL(f, import.meta.url));
// faces named, never the machine's own: they differ from runner to runner
const OURS = { en: 'lib/site-fonts/inter-latin-600.woff2',
  ar: 'lib/site-fonts/ibm-plex-sans-arabic-arabic-600.woff2' };
const WIDE = 'file:///usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';

test('a phone button never takes three lines', async () => {
  const labels = { en: `Book a ${NAME} demo`,
    ar: `احجزوا عرضًا توضيحيًا لنظام ${NAME}` };
  const system = '.btn{padding-inline:24px;font-size:1.125rem}';
  for (const [lang, label] of Object.entries(labels)) {
    const link = keepNames(`<a class="btn" href="#">${label}</a>`, [NAME]);
    for (const [face, wide] of [[OURS[lang], false], [WIDE, true]]) {
      // the filed subsets hold one script each: Inter stands behind for
      // the Latin name inside Arabic words
      const src = (name, f) => `@font-face{font-family:${name};font-weight:`
        + `100 900;src:url(data:font/woff2;base64,${
          fontFile(f).toString('base64')})}`;
      const set = `${src('W', face)}${src('L', OURS.en)}`
        + '.btn{font-family:W,L}';
      const html = doc(`<div style="margin:0 20px;display:grid">${link}</div>`,
        read('base.css') + system + set, lang);
      for (const width of [360, 390]) {
        const tab = await open(html, width);
        const got = await tab.evaluate(async () => {
          await document.fonts.ready;
          const a = document.querySelector('a');
          const r = document.createRange();
          r.selectNodeContents(a);
          return { loaded: [...document.fonts]
            .some((f) => f.status === 'loaded'),
          lines: new Set([...r.getClientRects()].filter((x) => x.width > 1)
            .map((x) => Math.round((x.top + x.height / 2) / 10))).size };
        });
        assert.ok(got.loaded, 'the face is loaded');
        // one line at 390 in our own face; never three in any
        const most = lang === 'en' && width === 390 && !wide ? 1 : 2;
        assert.ok(got.lines <= most, `${lang} ${width}${
          wide ? ' wide' : ''}: ${got.lines} lines`);
        await tab.context().close();
      }
    }
  }
});

test('a product\'s questions stand under a heading where approved', () => {
  const faq = '<section class="pp-faq">\n<details><summary>Q</summary>'
    + '<p>A</p></details></section>';
  const words = { en: { faq: 'Frequently asked questions' },
    ar: { faq: 'Frequently asked questions' } };
  const headed = headedFaq(faq, words, 'en');
  assert.match(headed, /<h2>Frequently asked questions<\/h2>\n<details>/);
  assert.equal(headedFaq(faq, words, 'ar'), faq);
  // the answers are the list's: the heading needs no block of its own,
  // and a heading with nothing under it still does
  assert.deepEqual(answerBlockFaults(headed, false), []);
  assert.equal(answerBlockFaults('<h2>Bare</h2>', false).length, 1);
});

test('each page and language gets its own designed card', async () => {
  const out = fs.mkdtempSync(path.join(dir, 'site-'));
  const page = { key: 'privacy', copy: { text: {} }, doc: {
    en: { lead: [{ k: 'h1', t: 'Privacy policy' }] },
    ar: { lead: [{ k: 'h1', t: 'إشعار الخصوصية' }] } } };
  const ctx = { out, typeface: FACES, brand: 'Brand',
    languages: ['en', 'ar'], pages: [page],
    screens: {}, theme: { bg: '#111', ink: '#fff', accent: '#fc0' } };
  await drawCards(ctx, [{ page, lang: 'en' }, { page, lang: 'ar' }]);
  for (const lang of ['en', 'ar']) {
    const buf = fs.readFileSync(path.join(out, cardFile(page, lang)));
    assert.ok(buf.length < 300 * 1024);
    const sof = buf.indexOf(Buffer.from([0xff, 0xc0]));
    assert.deepEqual([buf.readUInt16BE(sof + 7), buf.readUInt16BE(sof + 5)],
      CARD);
    const tags = headTags({ origin: 'https://x.ae', name: 'B', org:
      { name: 'B' }, pages: [] }, { ...shareOf(page, lang, ctx), lang,
      path: '/a', title: 't', description: 'd' });
    assert.match(tags, new RegExp(`og:image" content="https://x.ae/${
      cardFile(page, lang)}`));
    assert.match(tags, /og:image:width" content="1200"/);
    assert.match(tags, /og:image:alt" content="Brand: /);
  }
});

test('a page that shows no screen of its own borrows none', () => {
  const ctx = { ...ctx404(), screens: { one: { src: 'assets/one.png' } } };
  ctx.first.groups = [{ product: { en: 'B - Thing' }, screens: ['one'] }];
  const [home, contact] = ctx.pages;
  const legal = { ...contact, key: 'privacy', legal: true };
  assert.equal(screenOf(home, 'en', ctx).src, 'assets/one.png');
  for (const page of [legal, contact]) {
    assert.equal(screenOf(page, 'en', ctx), null, page.key);
  }
  const card = cardHtml({ ...legal, doc: { en: { lead: [
    { k: 'h1', t: 'Privacy policy' }] } } }, 'en', ctx, []);
  assert.match(card, /<body class="type">/);
  assert.doesNotMatch(card, /class="shot"/);
});
