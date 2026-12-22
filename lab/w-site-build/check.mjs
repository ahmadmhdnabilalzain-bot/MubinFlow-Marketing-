// Opens a built site in Chromium and checks it the way a visitor meets
// it: console, links, overflow 320-1440, direction, reduced motion, no
// script; screenshots at 1440 and 390 px (scale 2).
// usage: node lab/w-site-build/check.mjs <build folder> [shots folder]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

const [build, shots] = process.argv.slice(2);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript',
  '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.avif': 'image/avif', '.png': 'image/png', '.woff2': 'font/woff2',
  '.xml': 'application/xml', '.txt': 'text/plain' };
const WIDTHS = [320, 390, 768, 1024, 1440];

const server = http.createServer((q, s) => {
  const rel = decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/^\//, '');
  const f = path.join(path.resolve(build), rel.replace(/(^|\/)$/,
    '$1index.html'));
  const ok = f.startsWith(path.resolve(build)) && fs.existsSync(f)
    && fs.statSync(f).isFile();
  s.writeHead(ok ? 200 : 404, { 'content-type': TYPES[path.extname(f)]
    ?? 'application/octet-stream' });
  s.end(ok ? fs.readFileSync(f) : 'not found');
});

/** Scrolls the whole page so reveals and lazy pictures have run. */
async function walk(page) {
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 400) {
    await page.evaluate((v) => scrollTo(0, v), y);
    await page.waitForTimeout(60);
  }
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(700);
}

const facts = () => ({
  dir: document.documentElement.dir || 'ltr',
  lang: document.documentElement.lang,
  over: document.documentElement.scrollWidth - innerWidth,
  links: [...document.querySelectorAll('a[href]')].map((a) =>
    a.getAttribute('href')),
  broken: [...document.images].filter((i) => !i.complete
    || !i.naturalWidth).map((i) => i.getAttribute('src')),
  hidden: [...document.querySelectorAll('main p,main h1,main h2,main li')]
    .filter((e) => e.getClientRects().length && +getComputedStyle(e)
      .opacity < 0.99).length,
  words: document.querySelector('main')?.innerText.trim().length ?? 0,
  // English text on a right-to-left page that is not marked as English
  unmarked: document.documentElement.dir !== 'rtl' ? []
    : [...document.querySelectorAll('main label,main button,main p,'
      + 'main h1,main h2,main li,.skip')].filter((e) => !e.closest(
      '[lang=en]') && /[A-Za-z]{3}/.test(e.textContent)
      && !/[©\u0600-\u06FF]/.test(e.textContent)
      && !e.querySelector('input,textarea')?.closest('.hp'))
      .map((e) => e.textContent.trim().slice(0, 40)),
});

async function visit(browser, base, file, opts) {
  const ctx = await browser.newContext({ viewport: { width: opts.width,
    height: 900 }, deviceScaleFactor: opts.shot ? 2 : 1,
  javaScriptEnabled: opts.js ?? true,
  reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => r.status() >= 400 && errors.push(
    `${r.status()} ${r.url()}`));
  await page.goto(`${base}/${file}`, { waitUntil: 'networkidle' });
  if (opts.js ?? true) await walk(page);
  const f = await page.evaluate(facts);
  if (opts.shot) await page.screenshot({ path: opts.shot, fullPage: true,
    type: 'jpeg', quality: 68 });
  await ctx.close();
  return { ...f, errors };
}

function judge(file, mode, f) {
  const out = [];
  const say = (m) => out.push(`${file} [${mode}] ${m}`);
  if (f.errors.length) say(`console: ${f.errors.slice(0, 3).join(' | ')}`);
  if (f.over > 0) say(`overflows by ${f.over}px`);
  if (f.broken.length) say(`broken pictures: ${f.broken.join(', ')}`);
  if (f.unmarked.length) say(`unmarked English: ${f.unmarked.slice(0, 3)
    .join(' | ')}`);
  if (f.words < 100) say(`only ${f.words} characters in main`);
  if (f.hidden && mode !== '1440') say(`${f.hidden} texts not opaque`);
  const ar = file.startsWith('ar/');
  if (f.dir !== (ar ? 'rtl' : 'ltr') || !f.lang.startsWith(ar ? 'ar' : 'en')) {
    say(`dir ${f.dir} lang ${f.lang}`);
  }
  for (const href of f.links) {
    const [to, hash] = href.split('#');
    if (/^(https?:|mailto:|tel:)/.test(to)) continue;
    const rel = to.replace(/^\//, '').replace(/(^|\/)$/, '$1index.html');
    const target = path.join(build, to ? rel : file);
    if (!fs.existsSync(target)) say(`link to nothing: ${href}`);
    else if (hash && !fs.readFileSync(target, 'utf8').includes(
      `id="${hash}"`)) say(`no anchor: ${href}`);
  }
  return out;
}

await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const files = ['en', 'ar'].flatMap((l) => fs.readdirSync(path.join(build, l))
  .filter((f) => f.endsWith('.html')).map((f) => `${l}/${f}`)).sort();
if (shots) fs.mkdirSync(shots, { recursive: true });
const faults = [];
for (const file of files) {
  const name = file.replace('.html', '').replace('/', '-');
  for (const width of WIDTHS) {
    const shot = shots && (width === 1440 || width === 390)
      ? path.join(shots, `${name}-${width}.jpg`) : null;
    faults.push(...judge(file, `${width}`,
      await visit(browser, base, file, { width, shot })));
  }
  for (const [mode, opts] of [['reduced', { reduced: true }],
    ['no-script', { js: false }]]) {
    faults.push(...judge(file, mode,
      await visit(browser, base, file, { width: 390, ...opts })));
  }
}
await browser.close();
server.close();
console.log(JSON.stringify({ pages: files.length, widths: WIDTHS,
  modes: ['reduced', 'no-script'], faults }, null, 1));
