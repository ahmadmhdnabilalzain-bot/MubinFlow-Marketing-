// Captures the Insurance Brokers product's own screens, desktop and
// phone, from the platform's browser-only demo (fictional data).
// Usage: node capture-broker.mjs <base> <outDir>
// Each picture carries a visible "Example" mark added at capture time.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [base, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const SIZES = { desktop: { width: 1440, height: 900 },
  phone: { width: 390, height: 844 } };
const SCREENS = [
  ['broker-home', '/home'],
  ['broker-clients', '/broker/clients'],
  ['broker-client-360', '/broker/clients/cli-001'],
  ['broker-policy', '/broker/clients/cli-001/policy/pol-gm-01'],
  ['broker-renewals', '/broker/renewals'],
  ['broker-renewals-list', '/crm/renewals'],
  ['broker-quotes', '/broker/quotes'],
  ['broker-quote-compare', '/broker/quotes/qt-002'],
  ['broker-quote-new', '/broker/quotes/new'],
  ['broker-claims-desk', '/broker-claimdesk/board'],
  ['broker-motor-claim', '/broker-motorclaims/claims/clm-006'],
  ['broker-tasks', '/home/tasks'],
  ['broker-overdue-premiums', '/bkprem/past-due'],
  ['broker-commission-statements', '/broker/commissions/statements'],
];
const MARK = `
  .example-mark{position:fixed;right:12px;top:4px;z-index:2147483647;
  background:#f7c948;color:#10151c;font:700 13px/1 system-ui,sans-serif;
  padding:5px 10px;border-radius:5px;border:1px solid #10151c}`;
const CAP = { desktop: 2200, phone: 2600 };
// Lists that run on into private-looking person names stop early.
const CUT = { 'broker-clients': { desktop: 1380, phone: 1500 } };
const inventory = [];
const browser = await chromium.launch();

async function signIn(ctx) {
  const p = await ctx.newPage();
  await p.goto(`${base}/?tenant=sahra&reset=1`,
    { waitUntil: 'networkidle' });
  await p.getByText('I work at the brokerage').click();
  await p.getByText('Yousef Al Hammadi').first().click();
  await p.waitForTimeout(1500);
  return p;
}

async function shoot(p, size, name, url) {
  await p.evaluate((h) => { location.hash = h; }, url);
  await p.waitForLoadState('networkidle');
  await p.waitForTimeout(1500);
  await p.setViewportSize(SIZES[size]);
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  await p.setViewportSize({ width: SIZES[size].width,
    height: Math.min(Math.max(h, SIZES[size].height),
      CUT[name]?.[size] ?? CAP[size]) });
  await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelectorAll('.example-mark')
    .forEach((e) => e.remove()));
  await p.addStyleTag({ content: MARK });
  await p.evaluate(() => {
    const m = document.createElement('div');
    m.className = 'example-mark';
    m.textContent = 'Example';
    document.body.appendChild(m);
  });
  const box = await p.locator('.example-mark').boundingBox();
  if (!box || box.x < 0 || box.y < 0 || box.x + box.width > SIZES[size].width)
    throw new Error(`Example mark is not visible on ${name} ${size}`);
  const file = `${name}-${size}.png`;
  await p.screenshot({ path: path.join(out, file) });
  await p.evaluate(() => document.querySelector('.example-mark')?.remove());
  const text = await p.locator('main, body').first().innerText();
  const fits = await p.evaluate(() =>
    document.documentElement.scrollWidth <= window.innerWidth);
  inventory.push({ name, product: 'insurance-brokers', size, url, file,
    status: 'ok', fits, marked: true,
    heading: (text.split('\n').find((l) => l.trim()) || '').trim(),
    text: text.replace(/\n{3,}/g, '\n\n').slice(0, 3000) });
}

for (const size of Object.keys(SIZES)) {
  const ctx = await browser.newContext({ viewport: SIZES[size],
    deviceScaleFactor: 1 });
  const p = await signIn(ctx);
  for (const [name, url] of SCREENS) {
    try { await shoot(p, size, name, url); } catch (e) {
      console.log('FAIL', name, size, e.message);
      inventory.push({ name, product: 'insurance-brokers', size, url,
        status: 'error', error: String(e.message).slice(0, 200) }); }
  }
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(out, 'inventory.json'),
  JSON.stringify(inventory, null, 2) + '\n');
const bad = inventory.filter((i) => i.status !== 'ok' || !i.fits);
console.log(`${inventory.length} shots, ${bad.length} problems`);
for (const b of bad) console.log(b.name, b.size, b.status, b.fits);
if (bad.length) process.exit(1);
