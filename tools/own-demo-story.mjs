#!/usr/bin/env node
// Retakes the pictures of our own product's story from its public demo
// (made-up data, no sign-in), in both languages: a quote followed to a
// policy, and one record as each of its readers sees it. It files
// story.json beside the pictures: which screen is which step or view,
// and where the value they share stands on each. The site builder reads
// that file (tools/lib/site-build/story/file.mjs); nothing is retouched.
//   node tools/own-demo-story.mjs [site-dir]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { at, click, DESK, open, PHONE, scrollTo_, shoot, top }
  from './lib/demo-capture.mjs';

const SITE = process.argv[2] ?? path.join(import.meta.dirname, '..',
  'docs/briefs/site-v3-client/screens/insurance-brokers');
const LANGS = ['en', 'ar'];
const suffix = (lang) => (lang === 'en' ? '' : `-${lang}`);
const proxy = process.env.HTTPS_PROXY;
const snap = (page, id, o) => shoot(SITE, page, id, o);

async function upToQuotes(page, take) {
  await page.fill('input[name=name]', 'Layla Demo Rahman');
  await page.fill('input[name=mobile]', '+971 50 000 0000');
  await page.fill('input[name=email]', 'layla.rahman@mail.demo.example');
  await take(1);
  await click(page, page.locator('button[type=submit]'));
  const use = page.getByRole('button', { name: 'Use this sample' });
  for (const i of [0, 2, 4]) await click(page, use.nth(i), 1800);
  await page.fill('input[name=firstReg]', '01/07/2021');
  await page.fill('input[name=licenceIssue]', '10/03/2016');
  const dob = page.locator('input[name=dob]');
  if (!await dob.inputValue()) await dob.fill('12/05/1990');
  // what was read off the card, from its own heading down
  await scrollTo_(page, 'Vehicle registration card');
  await take(2);
  await click(page, page.locator('button[type=submit]').last());
  await top(page);
  await take(3);
}

/** The quote link to the issued policy, one picture a step. The
 * product's public quote pages are English only, so is this set. */
async function flow(browser) {
  const { context, page } = await open(browser, PHONE, 'en',
    '#/get-quote/motor');
  const take = (n) => snap(page, `flow-${n}`);
  await upToQuotes(page, take);
  await click(page, page.locator('button', { hasText: /Ofuq/ }).first());
  for (const box of await page.locator('input[type=checkbox]').all()) {
    await box.check().catch(() => {});
  }
  await top(page);
  await take(4);
  await click(page, page.locator('button', { hasText: 'Pay by card' }));
  await click(page, page.locator('button', { hasText: /1,899\.28/ }), 5000);
  await top(page);
  await take(5);
  await context.close();
}

// each view: who reads it, the screen, what it shares with the others
const VIEWS = [
  { record: 'person', door: 'broker', size: DESK, id: 'view-person-broker',
    hash: '#/broker/clients/cli-053', line: 'broker-home',
    texts: ['26,061', 'NJM-2026-00090H'] },
  { record: 'person', door: 'client', size: PHONE, id: 'view-person-client',
    hash: '#/client', line: 'client-claims',
    from: { en: 'Needs your attention', ar: 'يحتاج' },
    texts: ['26,061', 'CLM-2026-0035'] },
  { record: 'claim', door: 'broker', size: DESK, id: 'view-claim-broker',
    hash: '#/broker-claimdesk/claim/clm-035', line: 'broker-home',
    texts: ['CLM-2026-0035', '3,260'] },
  { record: 'claim', door: 'client', size: PHONE, id: 'view-claim-client',
    hash: '#/client/claims', line: 'client-claims',
    from: { en: 'My claims', ar: 'مطالباتي' },
    texts: ['CLM-2026-0035', '3,260'] },
  { record: 'company', door: 'broker', size: DESK, id: 'view-company-broker',
    hash: '#/broker/clients/cli-001', line: 'broker-home',
    from: { en: 'Policies', ar: 'الوثائق' },
    texts: ['NJM-2025-00008M', 'NJM-2025-00001H'] },
  { record: 'company', door: 'company', size: PHONE,
    id: 'view-company-portal', hash: '#/client/fleet',
    line: 'company-fleet', texts: ['NJM-2025-00008M'] },
];

async function views(browser, lang) {
  const out = {};
  for (const v of VIEWS) {
    const { context, page, go } = await at(browser, v.size, lang, v.door);
    await go(v.hash);
    if (v.from) await scrollTo_(page, v.from[lang]);
    out[v.id] = await snap(page, `${v.id}${suffix(lang)}`, {
      texts: v.texts });
    await context.close();
  }
  return out;
}

// the client side's own screens, for the product's page
const SHELF = [
  { id: 'shelf-cover', door: 'client', hash: '#/client/cover' },
  { id: 'shelf-cards', door: 'client', hash: '#/client/documents',
    from: { en: 'Insurance cards', ar: 'بطاقات التأمين' } },
  { id: 'shelf-members', door: 'company', hash: '#/client/members' },
];

async function shelf(browser, lang) {
  for (const v of SHELF) {
    const { context, page, go } = await at(browser, PHONE, lang, v.door);
    await go(v.hash);
    if (v.from) await scrollTo_(page, v.from[lang]);
    await snap(page, `${v.id}${suffix(lang)}`);
    await context.close();
  }
}

// the home page's own screens: no product page shows them
const HOME = [
  { id: 'home-pay', door: 'client', size: PHONE, hash: '#/client/payments' },
  { id: 'home-company-pay', door: 'company', size: PHONE,
    hash: '#/client/payments' },
];
// the premiums list, whose Arabic is whole, on the About page
const ABOUT = { id: 'broker-insurance', door: 'broker', hash:
  '#/bkprem/premiums', size: { viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2 } };

async function home(browser, lang) {
  for (const v of [...HOME, ...lang === 'en' ? [] : [ABOUT]]) {
    const { context, page, go } = await at(browser, v.size, lang, v.door);
    await go(v.hash);
    await snap(page, `${v.id}${suffix(lang)}`);
    await context.close();
  }
}

const story = (marks) => ({
  product: 'MubinFlow - Insurance Brokers',
  cover: { desk: 'broker-home', phones: HOME.map((v) => v.id),
    own: { desk: 'broker-renewals', phone: 'broker-renewals-phone' },
    about: 'broker-insurance' },
  flow: { answers: 'How does a quote become a policy?',
    steps: [1, 2, 3, 4, 5].map((n) => `flow-${n}`),
    names: ['stepAbout', 'stepPapers', 'stepQuotes', 'stepPay',
      'stepPolicy'] },
  thread: { answers: 'What does your brokerage team work on?',
    screen: 'broker-quotes', phone: 'broker-quotes-phone' },
  shelf: { answers: 'What do your clients see?',
    screens: SHELF.map((v) => v.id) },
  records: ['claim', 'person', 'company'].map((id) => ({ id,
    views: VIEWS.filter((v) => v.record === id).map((v) => ({ screen: v.id,
      line: v.line, device: v.size === PHONE ? 'phone' : 'desk',
      marks: { en: marks.en[v.id], ar: marks.ar[v.id] } })) })),
});

const browser = await chromium.launch(proxy
  ? { proxy: { server: proxy } } : {});
/** ONLY=home retakes the home page's and About's screens alone. */
async function all() {
  for (const lang of LANGS) await home(browser, lang);
  if (process.env.ONLY === 'home') return;
  await flow(browser);
  const marks = {};
  for (const lang of LANGS) {
    await shelf(browser, lang);
    marks[lang] = await views(browser, lang);
  }
  fs.writeFileSync(path.join(SITE, 'story.json'),
    `${JSON.stringify(story(marks), null, 1)}\n`);
}

try {
  await all();
} finally {
  await browser.close();
}
