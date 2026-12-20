#!/usr/bin/env node
// Smoke test of a running web app: loads each public page in English
// and Arabic in Chromium and fails on any 5xx answer, console error,
// page error or failed request. Deploys and creates nothing.
//   node tools/smoke-web.mjs <origin> [--base /marketing]
//     [--paths /,/sign-up,/support,/start,/sign-in]
import { createRequire } from 'node:module';

const USAGE = 'usage: smoke-web.mjs <origin> [--base /marketing] '
  + '[--paths /,/sign-up,...]';
const a = process.argv.slice(2);
const flag = (n, d) => (a.includes(n) ? a[a.indexOf(n) + 1] : d);
const origin = a.find((x) => x.startsWith('http'));
if (!origin || a.includes('--help')) {
  console.log(USAGE);
  process.exit(origin ? 0 : 2);
}
const base = flag('--base', '/marketing').replace(/\/+$/, '');
const paths = flag('--paths', '/,/sign-up,/support,/start,/sign-in')
  .split(',');
const LANGS = ['en', 'ar'];
const COOKIE = 'mf_locale';

/** Everything wrong with one page load, as short sentences. */
async function visit(browser, lang, p) {
  const ctx = await browser.newContext();
  await ctx.addCookies([{ name: COOKIE, value: lang, url: origin }]);
  const page = await ctx.newPage();
  const bad = [];
  page.on('console', (m) => {
    if (m.type() === 'error') bad.push(`console: ${m.text()}`);
  });
  page.on('pageerror', (e) => bad.push(`page error: ${e.message}`));
  page.on('requestfailed', (r) =>
    bad.push(`request failed: ${r.url()} ${r.failure()?.errorText}`));
  page.on('response', (r) => {
    if (r.status() >= 500) bad.push(`${r.status()} ${r.url()}`);
  });
  const res = await page.goto(origin + base + (p === '/' ? '' : p),
    { waitUntil: 'networkidle' });
  const dir = await page.evaluate(() => document.documentElement.dir);
  const status = res ? res.status() : 0;
  if (status === 0 || status >= 500) bad.push(`final status ${status}`);
  if (lang === 'ar' && dir !== 'rtl') bad.push(`dir is "${dir}"`);
  const text = await page.evaluate(() => document.body.innerText);
  const arabic = /[\u0600-\u06FF]/.test(text);
  if (lang === 'ar' && !arabic) bad.push('no Arabic text on the page');
  const at = new URL(page.url()).pathname;
  await ctx.close();
  return { lang, p, status, at, bad };
}

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
let failed = 0;
for (const lang of LANGS) {
  for (const p of paths) {
    const r = await visit(browser, lang, p);
    const ok = r.bad.length === 0;
    if (!ok) failed += 1;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${r.lang} ${r.p} -> ${r.at} `
      + `(${r.status})`);
    for (const b of r.bad) console.log(`  ${b}`);
  }
}
await browser.close();
console.log(`smoke: ${LANGS.length * paths.length - failed} passed, `
  + `${failed} failed`);
process.exit(failed ? 1 : 0);
