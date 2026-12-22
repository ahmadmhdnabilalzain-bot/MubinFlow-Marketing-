#!/usr/bin/env node
// Retakes the pictures of our own product for its social set, from its
// public demo (made-up data, no sign-in). Taken at a phone's width: a
// post is read on a phone, and a desktop screen shrunk into one is not.
// The floating help button is left out, because it lies over the content.
//   node tools/own-demo-screens.mjs [out-dir]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const DEMO = 'https://hr-payroll-demo-site-223y.onrender.com/?tenant=sahra';
const OUT = process.argv[2] ?? path.join(import.meta.dirname, '..',
  'docs/briefs/site-v3-client/screens/insurance-brokers/social');
const PHONE = { viewport: { width: 430, height: 1400 },
  deviceScaleFactor: 3, isMobile: true, hasTouch: true };
// a page is its address, or the name of its link
const SETS = [
  [['I work at the brokerage', 'Yousef Al Hammadi'], {
    'broker-home': '#/home', 'broker-insurance': '#/bkprem/premiums',
    'broker-quotes': '#/broker/quotes',
    'broker-renewals': '#/broker/renewals',
    'broker-commission': '#/broker/commissions' }],
  [['I am a client', 'Faisal Barakat'], { 'client-home': '#/client',
    'client-claims': '#/client/claims' }],
  [['I am a company', 'Noura Al Ketbi'], { 'company-fleet': 'Fleet',
    'company-medical': 'Group medical' }],
];

async function settle(page) {
  await page.waitForLoadState('networkidle');
  await page.mouse.move(0, 0);
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.activeElement?.blur();
    scrollTo(0, 0);
    // no word is left alone on a last line; the wording is untouched
    const css = document.createElement('style');
    css.textContent = '* { text-wrap: pretty }';
    document.head.append(css);
    for (const b of document.querySelectorAll('button, a')) {
      let el = b;
      while (el && getComputedStyle(el).position !== 'fixed') {
        el = el.parentElement;
      }
      if (el && b.innerText.trim() === 'Ask') el.style.display = 'none';
    }
  });
  await page.waitForTimeout(2500);
}

async function take(browser, [[door, who], pages]) {
  const context = await browser.newContext({ ...PHONE,
    colorScheme: 'light' });
  const page = await context.newPage();
  await page.goto(DEMO, { waitUntil: 'networkidle' });
  await page.getByText(door, { exact: true }).click();
  await page.getByText(who).click();
  await settle(page);
  const links = {};
  for (const [id, to] of Object.entries(pages)) {
    links[id] = to.startsWith('#') ? to : await page.locator('a',
      { hasText: new RegExp(`^${to}$`) }).first().getAttribute('href');
  }
  await page.evaluate(() => localStorage.setItem('prefs',
    JSON.stringify({ lang: 'en', theme: 'light' })));
  await page.reload();
  await settle(page);
  for (const [id, to] of Object.entries(links)) {
    await page.evaluate((h) => { location.hash = h; }, to);
    await settle(page);
    await page.screenshot({ path: path.join(OUT, `${id}.png`) });
    console.log(`${id}.png`);
  }
  await context.close();
}

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
try {
  for (const set of SETS) await take(browser, set);
} finally {
  await browser.close();
}
