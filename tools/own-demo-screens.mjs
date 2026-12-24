#!/usr/bin/env node
// Retakes the pictures of our own product from its public demo (made-up
// data, no sign-in). Two sets in one run: the social set, at a phone's
// width, because a post is read on a phone; and the website's set, each
// screen as a desktop picture and a phone twin (<id>-phone) that ends on
// a whole card. The floating help button is left out, because it lies
// over the content.
//   node tools/own-demo-screens.mjs [social-dir] [site-dir]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');

const DEMO = 'https://hr-payroll-demo-site-223y.onrender.com/?tenant=sahra';
const SITE = process.argv[3] ?? path.join(import.meta.dirname, '..',
  'docs/briefs/site-v3-client/screens/insurance-brokers');
const OUT = process.argv[2] ?? path.join(SITE, 'social');
const PHONE = { viewport: { width: 430, height: 1400 },
  deviceScaleFactor: 3, isMobile: true, hasTouch: true };
const DESKTOP = { viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2 };
// the website's screens; a phone twin starts at its heading (else the
// line given) and ends under the card that holds the second text
const TWINS = {
  'broker-home': ['\u00b7 Sahra Demo', '58 clients'],
  'broker-quotes': [null, 'Fictional demo data.'],
  'broker-renewals': [null, 'Lapsed'],
  'client-claims': [null, 'Claimed'],
  'company-fleet': [null, 'DX F 1548'],
  'company-medical': [null, 'Request a leaver'],
  'view-claim-broker': [null, '3,260'],
};
// the story tool shoots this one's desktop picture, with its marks
const PHONE_ONLY = new Set(['view-claim-broker']);
// a margin over the heading; less under the card, to stop before the next
const AIR = [12, 6];
// a page is its address, or the name of its link
const SETS = [
  [['I work at the brokerage', 'Yousef Al Hammadi'], {
    'broker-home': '#/home', 'broker-insurance': '#/bkprem/premiums',
    'broker-quotes': '#/broker/quotes',
    'broker-renewals': '#/broker/renewals',
    'broker-commission': '#/broker/commissions',
    'view-claim-broker': '#/broker-claimdesk/claim/clm-035' }],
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

/** A signed-in page on one door, its links found, in English light. */
async function open(browser, size, [door, who], pages) {
  const context = await browser.newContext({ ...size,
    colorScheme: 'light' });
  const page = await context.newPage();
  await page.goto(DEMO, { waitUntil: 'networkidle' });
  await page.getByText(door, { exact: true }).click();
  await page.getByText(who).click();
  await settle(page);
  const links = {};
  for (const [id, to] of Object.entries(pages)) {
    // a phone's menu holds the named links; a desktop takes the same
    links[id] = to.startsWith('#') ? to : await page.locator('a',
      { hasText: new RegExp(`^${to}$`) }).first().getAttribute('href');
  }
  await page.evaluate(() => localStorage.setItem('prefs',
    JSON.stringify({ lang: 'en', theme: 'light' })));
  await page.reload();
  await settle(page);
  return { context, page, links };
}

/** Where a phone twin is cut: from its heading to under its last card.
 * A crop that would show a VAT line is refused. */
function twinBox([from, last, [over, under]]) {
  const seen = (e) => e.getClientRects().length > 0;
  const holding = (text) => [...document.querySelectorAll('body *')]
    .find((e) => seen(e) && [...e.childNodes].some((n) => n.nodeType === 3
      && n.textContent.includes(text)));
  const carded = (e) => {
    const s = getComputedStyle(e);
    return (parseFloat(s.borderTopWidth) && parseFloat(s.borderLeftWidth))
      || s.boxShadow !== 'none';
  };
  const head = from ? holding(from) : [...document.querySelectorAll('h1')]
    .find(seen);
  let card = holding(last);
  while (card && !carded(card)) card = card.parentElement;
  if (!head || !card) return null;
  const y = head.getBoundingClientRect().top + scrollY - over;
  const end = card.getBoundingClientRect().bottom + scrollY + under;
  const vat = [...document.querySelectorAll('body *')].some((e) => seen(e)
    && !e.children.length && /\bVAT\b/.test(e.textContent)
    && e.getBoundingClientRect().top + scrollY < end
    && e.getBoundingClientRect().bottom + scrollY > y);
  return vat ? null : { x: 0, y, width: innerWidth, height: end - y };
}

/** The smallest type a reader is meant to read between `y0` and `y1`,
 * in the product's own px, and the elements that hold it. */
function smallest([y0, y1]) {
  let min = { px: Infinity, say: '' };
  for (const e of document.querySelectorAll('body *')) {
    const own = [...e.childNodes].find((n) => n.nodeType === 3
      && n.textContent.trim());
    const b = e.getBoundingClientRect();
    if (!own || b.width < 2 || b.height < 2) continue;
    if (b.bottom + scrollY <= y0 || b.top + scrollY >= y1) continue;
    const s = getComputedStyle(e);
    if (s.visibility !== 'visible' || !+s.opacity) continue;
    const px = parseFloat(s.fontSize);
    if (px < min.px) min = { px, say: own.textContent.trim() };
  }
  return min;
}

/** Files what the build needs to measure a drawn screen. */
async function note(page, key, [y0, y1], scale) {
  const { px, say } = await page.evaluate(smallest, [y0, y1]);
  const file = path.join(SITE, 'text.json');
  const all = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  all[key] = { text: px, scale };
  fs.writeFileSync(file, `${JSON.stringify(all, null, 1)}\n`);
  console.log(`${key}: smallest ${px}px "${say}"`);
}

const webp = (png, file) => sharp(png).webp({ quality: 92 })
  .toFile(path.join(SITE, file));

async function shootSite(page, id, phone) {
  if (!phone) {
    await note(page, id, [0, DESKTOP.viewport.height],
      DESKTOP.deviceScaleFactor);
    return webp(await page.screenshot(), `${id}.webp`);
  }
  const clip = await page.evaluate(twinBox, [...TWINS[id], AIR]);
  if (!clip) throw new Error(`${id}: no clean phone crop`);
  await note(page, `${id}-phone`, [clip.y, clip.y + clip.height],
    PHONE.deviceScaleFactor);
  return webp(await page.screenshot({ clip, fullPage: true }),
    `${id}-phone.webp`);
}

/** One door's pages, each shot by `shot(page, id)`. */
async function take(browser, size, [door, pages], shot) {
  const { context, page, links } = await open(browser, size, door, pages);
  for (const [id, to] of Object.entries(links)) {
    await page.evaluate((h) => { location.hash = h; }, to);
    await settle(page);
    await shot(page, id);
  }
  await context.close();
}

const social = async (page, id) => {
  await page.screenshot({ path: path.join(OUT, `${id}.png`) });
  console.log(`${id}.png`);
};

const site = (phone) => async (page, id) => {
  await shootSite(page, id, phone);
  console.log(`${id}${phone ? '-phone' : ''}.webp`);
};

/** The sets with only the website's screens. */
const onSite = SETS.map(([door, pages]) => [door, Object.fromEntries(
  Object.entries(pages).filter(([id]) => TWINS[id]))]);

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
try {
  for (const set of SETS) await take(browser, PHONE, set, social);
  // the phone finds the named links, so both sizes start as a phone does
  for (const set of onSite) {
    await take(browser, PHONE, set, site(true));
    const [door, pages] = set;
    await take(browser, DESKTOP, [door, Object.fromEntries(Object
      .entries(pages).filter(([id]) => !PHONE_ONLY.has(id)))], site(false));
  }
} finally {
  await browser.close();
}
