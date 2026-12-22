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
import { at, click, DESK, open, PHONE, rowBoxes, scrollTo_, shoot, top }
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
  { id: 'side-cover', door: 'client', hash: '#/client/cover' },
  { id: 'side-cards', door: 'client', hash: '#/client/documents',
    from: { en: 'Insurance cards', ar: 'بطاقات التأمين' } },
  { id: 'side-members', door: 'company', hash: '#/client/members' },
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

/** The claim followed day by day, on a desk and on a phone. */
async function thread(browser, lang) {
  const out = {};
  for (const [key, size] of [['rows', DESK], ['phoneRows', PHONE]]) {
    const { context, page, go } = await at(browser, size, lang, 'broker');
    await go('#/broker-claimdesk/claim/clm-035');
    if (key === 'phoneRows') {
      // from the first day's row down, in either language
      await page.evaluate(() => {
        const day = [...document.querySelectorAll('main *')].find((e) => [
          ...e.childNodes].some((n) => n.nodeType === 3
          && /^\s*12 \S+ 2026/.test(n.textContent)));
        scrollTo(0, day.getBoundingClientRect().top + scrollY - 110);
      });
      await page.waitForTimeout(700);
      await snap(page, `thread-phone${suffix(lang)}`);
    }
    out[key] = await page.evaluate(rowBoxes);
    await context.close();
  }
  return out;
}

const story = (marks, rows) => ({
  product: 'MubinFlow - Insurance Brokers',
  cover: { desk: 'broker-home', phones: ['flow-3', 'flow-5'],
    own: { desk: 'broker-renewals', phone: 'broker-quotes-phone' } },
  flow: { answers: 'How does a quote become a policy?',
    steps: [1, 2, 3, 4, 5].map((n) => `flow-${n}`),
    names: ['stepAbout', 'stepPapers', 'stepQuotes', 'stepPay',
      'stepPolicy'] },
  thread: { answers: 'What does your brokerage team work on?',
    screen: 'view-claim-broker', phone: 'thread-phone',
    rows: { en: rows.en.rows, ar: rows.ar.rows },
    phoneRows: { en: rows.en.phoneRows, ar: rows.ar.phoneRows } },
  shelf: { answers: 'What do your clients see?',
    screens: SHELF.map((v) => v.id) },
  records: ['claim', 'person', 'company'].map((id) => ({ id,
    views: VIEWS.filter((v) => v.record === id).map((v) => ({ screen: v.id,
      line: v.line, device: v.size === PHONE ? 'phone' : 'desk',
      marks: { en: marks.en[v.id], ar: marks.ar[v.id] } })) })),
});

const browser = await chromium.launch(proxy
  ? { proxy: { server: proxy } } : {});
// ONLY=thread retakes one part and keeps the rest of story.json
async function retake() {
  const file = path.join(SITE, 'story.json');
  const kept = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const lang of LANGS) {
    const t = await thread(browser, lang);
    kept.thread.rows[lang] = t.rows;
    kept.thread.phoneRows[lang] = t.phoneRows;
  }
  fs.writeFileSync(file, `${JSON.stringify(kept, null, 1)}\n`);
}

async function all() {
  await flow(browser);
  const marks = {};
  const rows = {};
  for (const lang of LANGS) {
    await shelf(browser, lang);
    rows[lang] = await thread(browser, lang);
    marks[lang] = await views(browser, lang);
  }
  fs.writeFileSync(path.join(SITE, 'story.json'),
    `${JSON.stringify(story(marks, rows), null, 1)}\n`);
}

try {
  await (process.env.ONLY === 'thread' ? retake() : all());
} finally {
  await browser.close();
}
