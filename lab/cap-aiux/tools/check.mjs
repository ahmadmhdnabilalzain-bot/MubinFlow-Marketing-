// Behaviour checks: transport, flow, focus, live regions, fallbacks.
import { chromium, open, answer, settle, BASE } from './lib.mjs';

let failed = 0;
const ok = (name, cond, extra = '') => {
  if (!cond) failed += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name} ${extra}`);
};

async function transport(browser) {
  const { ctx, page } = await open(browser, 'desk', { speed: 8 });
  const wait = page.waitForResponse((r) => r.url().endsWith('/api/chat'));
  await page.click('#begin');
  const res = await wait;
  ok('SSE content type',
    (res.headers()['content-type'] || '').includes('text/event-stream'));
  ok('AI SDK stream header',
    res.headers()['x-vercel-ai-ui-message-stream'] === 'v1');
  ok('focus moves to input', await page.evaluate(
    () => document.activeElement.id === 'input'));
  await settle(page, 100);
  ok('aria-busy cleared after stream', await page.evaluate(
    () => !document.querySelector('[aria-busy]')));
  ok('status announces full reply', (await page.textContent('#status'))
    .startsWith('The planner replied: Hello.'));
  ok('ruled options, no pills or cards', await page.evaluate(() =>
    !document.querySelector('.chip, .card, .panel')
    && [...document.querySelectorAll('.opt')].every((b) =>
      getComputedStyle(b).borderRadius === '0px')));
  await ctx.close();
}

async function freeText(browser) {
  const { ctx, page } = await open(browser, 'desk', { speed: 8 });
  await page.click('#begin');
  await settle(page, 100);
  await page.fill('#input', 'tell me a joke');
  await page.press('#input', 'Enter');
  await settle(page, 100);
  ok('unknown text is refused, not faked', (await page.textContent('#log'))
    .includes('I only follow a fixed script'));
  ok('flow did not advance', (await page.locator('.opt').count()) === 8);
  await page.fill('#input', 'Restaurant or cafe');
  await page.press('#input', 'Enter');
  await settle(page, 100);
  ok('typed option text advances', (await page.textContent('#log'))
    .includes('matters most'));
  await ctx.close();
}

async function stopAndLang(browser) {
  const { ctx, page } = await open(browser, 'desk', { speed: 0.5 });
  await page.click('#begin');
  await page.waitForSelector('.say');
  await page.click('#send');
  await page.waitForSelector('.bot .label');
  ok('Stop aborts with a visible note', (await page.textContent('.bot .label'))
    === 'Stopped.');
  await page.click('#lang');
  ok('language switch sets rtl and lang', await page.evaluate(
    () => document.documentElement.dir === 'rtl'
      && document.documentElement.lang === 'ar'));
  await ctx.close();
}

async function phoneAndFallback(browser) {
  const { ctx, page } = await open(browser, 'phone', { speed: 8 });
  await page.click('#begin');
  await settle(page, 100);
  ok('no horizontal scroll at 375', await page.evaluate(
    () => document.documentElement.scrollWidth <= innerWidth));
  await ctx.close();
  const b = await browser.newContext();
  const p2 = await b.newPage();
  await p2.route('**/api/chat', (r) => r.abort());
  await p2.goto(`${BASE}/?speed=8`);
  await p2.click('#begin');
  await p2.waitForSelector('.opt');
  ok('falls back to in-browser replay when no route', true);
  await b.close();
}

const browser = await chromium.launch();
for (const fn of [transport, freeText, stopAndLang, phoneAndFallback]) {
  await fn(browser);
}
await browser.close();
process.exit(failed ? 1 : 0);
