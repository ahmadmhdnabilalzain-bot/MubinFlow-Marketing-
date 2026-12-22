// The built Contact page in a real browser, posting to the site's worker
// on the local Cloudflare runtime. usage:
//   node lab/w-site-build/pages-form.mjs <build>
import fs from 'node:fs';
import { chromium } from 'playwright';
import { serve as files } from '../../tools/lib/site-qa-serve.mjs';
import { contrast, focusOrder } from './pages-a11y.mjs';

// the server takes the configuration this very build wrote
process.env.SERVER_CONFIG = `${process.argv[2]}.server.json`;
const { serve } = await import('../../packages/site-deploy/proof/local.mjs');
const mf = serve('preview');
await mf.dispatchFetch('https://x.example/__schema');
const site = await files(process.argv[2]);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const out = [];
let failed = 0;
const check = (name, ok, seen = '') => {
  failed += ok ? 0 : 1;
  out.push(`${ok ? 'ok  ' : 'FAIL'} ${name} ${seen}`.trim());
};

/** /api goes to the worker, as it does on the host. */
async function toWorker(route) {
  const r = route.request();
  const res = await mf.dispatchFetch(r.url(), { method: r.method(),
    headers: r.headers(), body: r.postData() });
  await route.fulfill({ status: res.status, body: await res.text(),
    headers: Object.fromEntries(res.headers) });
}

async function run(lang, width) {
  const at = `${lang} ${width}:`;
  const page = await browser.newPage({ viewport: { width, height: 844 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.route('**/api/**', toWorker);
  await page.goto(`${site.origin}/${lang}/contact.html?product=marketing`,
    { waitUntil: 'networkidle' });
  const chosen = await page.locator('select[name=product]').inputValue();
  check(`${at} product preselected from the address`,
    chosen === 'marketing', chosen);
  const order = await focusOrder(page);
  check(`${at} keyboard order`, order.join() === ['name', 'email',
    'product', 'kind', 'message', 'consent', 'BUTTON'].join(), order.join());
  const low = await contrast(page);
  check(`${at} contrast`, low.length === 0, low.join('; '));
  const state = () => page.locator('[data-state]:visible')
    .getAttribute('data-state');
  await page.press('button[type=submit]', 'Enter');
  check(`${at} empty send says what is missing`,
    await state() === 'invalid' && await page
      .evaluate(() => document.activeElement.name) === 'name');
  await page.fill('#f-name', 'TEST person');
  await page.fill('#f-email', 'test@demo.example');
  await page.fill('#f-message', 'TEST enquiry');
  await page.check('input[name=consent]');
  await page.waitForTimeout(3200); // the guard refuses a faster send
  await page.press('button[type=submit]', 'Enter');
  await page.locator('[data-state=success]:visible,'
    + '[data-state=failed]:visible').waitFor();
  check(`${at} sent, success shown`, await state() === 'success',
    await state());
  const kept = await page.evaluate(() => [document.cookie,
    localStorage.length, sessionStorage.length].join('/'));
  check(`${at} nothing stored`, kept === '/0/0', kept);
  check(`${at} no script error`, errors.length === 0, errors.join('; '));
  await page.close();
}

/** A press of Start reaches the count, once, with nothing stored. */
async function start(lang) {
  const page = await browser.newPage();
  await page.route('**/api/**', toWorker);
  await page.goto(`${site.origin}/${lang}/marketing.html`,
    { waitUntil: 'networkidle' });
  const sent = page.waitForResponse('**/api/count');
  await page.locator('a[data-count]').first().dblclick();
  const status = (await sent).status();
  const rows = await (await mf
    .dispatchFetch('https://x.example/__counts')).json();
  const n = rows.find((r) => r.key.endsWith(
    `marketing_start_clicked|language=${lang}`))?.n;
  check(`${lang}: a double press of Start counts once`,
    status === 204 && n === 1, `${status} ${n}`);
  await page.close();
}

for (const lang of ['en', 'ar']) await start(lang);
for (const lang of ['en', 'ar']) {
  for (const width of [1440, 390]) await run(lang, width);
}
await browser.close();
await site.close();
await mf.dispose();
out.push(failed ? `${failed} FAILED` : 'all passed');
console.log(out.join('\n'));
fs.writeFileSync(new URL('pages-form.txt', import.meta.url),
  `${out.join('\n')}\n`);
process.exitCode = failed ? 1 : 0;
