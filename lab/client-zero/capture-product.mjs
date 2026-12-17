// Captures the product's own screens, signed in as the demo people,
// desktop and phone. Usage: node capture-product.mjs <base> <outDir>
// Every screen shows example data; nothing is a real client.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [base, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const SIZES = { desktop: { width: 1440, height: 900 },
  phone: { width: 390, height: 844 } };
const inventory = [];
const browser = await chromium.launch();
const HIDE = 'nextjs-portal{display:none!important}';

async function signIn(ctx, who) {
  const p = await ctx.newPage();
  await p.goto(`${base}/sign-in`, { waitUntil: 'networkidle' });
  await p.selectOption('select', who);
  await p.click('form:has(select) button');
  await p.waitForLoadState('networkidle');
  return p;
}

async function shoot(p, size, name, url) {
  await p.goto(`${base}${url}`, { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: HIDE });
  const file = `${name}-${size}.png`;
  await p.screenshot({ path: path.join(out, file), fullPage: true });
  const text = await p.locator('main, body').first().innerText();
  const fits = await p.evaluate(() =>
    document.documentElement.scrollWidth <= window.innerWidth);
  inventory.push({ name, size, url, file, status: 'ok', fits,
    heading: (text.split('\n').find((l) => l.trim()) || '').trim(),
    text: text.replace(/\n{3,}/g, '\n\n').slice(0, 3000) });
}

async function run(size, who, screens) {
  const ctx = await browser.newContext({ bypassCSP: true, viewport: SIZES[size],
    deviceScaleFactor: 1 });
  const p = await signIn(ctx, who);
  for (const [name, url] of screens) {
    try { await shoot(p, size, name, url); }
    catch (e) { inventory.push({ name, size, url, status: 'error',
      error: String(e.message).slice(0, 200) }); }
  }
  await ctx.close();
}

const client = [['client-home', '/client'], ['client-plan', '/client/plan'],
  ['client-waiting', '/client/waiting'], ['client-orders', '/client/orders'],
  ['client-questions', '/client/questions'],
  ['client-setup-platforms', '/client/setup?step=platforms'],
  ['client-setup-files', '/client/setup?step=files'],
  ['client-figures', '/client/figures'],
  ['client-piece-returned',
    '/client/piece/00000000-0000-4000-8000-000000b00003']];
const operator = [['operator-home', '/operator'],
  ['operator-client', '/operator/demo-bakery'],
  ['operator-client-strategy-doc',
    '/operator/demo-bakery/doc/client-brief/1'],
  ['operator-orders', '/operator/orders'],
  ['operator-costs', '/operator/costs'],
  ['operator-health', '/operator/health'],
  ['operator-standing', '/operator/standing'],
  ['operator-first-shot', '/operator/first-shot']];
for (const size of Object.keys(SIZES)) {
  await run(size, 'owner', client);
  await run(size, 'operator', operator);
  // public pages
  const ctx = await browser.newContext({ bypassCSP: true, viewport: SIZES[size] });
  const p = await ctx.newPage();
  for (const [n, u] of [['sign-in', '/sign-in'], ['sign-up', '/sign-up']]) {
    try { await shoot(p, size, n, u); } catch (e) {
      inventory.push({ name: n, size, url: u, status: 'error' }); }
  }
  await ctx.close();
}

async function flow(size) {
  const ctx = await browser.newContext({ bypassCSP: true, viewport: SIZES[size] });
  const p = await ctx.newPage();
  const note = async (name, url) => {
    await p.addStyleTag({ content: HIDE });
    const file = `${name}-${size}.png`;
    await p.screenshot({ path: path.join(out, file), fullPage: true });
    const text = await p.locator('main, body').first().innerText();
    inventory.push({ name, size, url, file, status: 'ok', fits: true,
      heading: '', text: text.slice(0, 3000) });
  };
  await p.goto(`${base}/sign-up`, { waitUntil: 'networkidle' });
  await p.fill('#email', `example-${size}@example.test`);
  await p.click('button[type=submit]');
  const n = await p.locator('[data-testid=scripted-note]').innerText();
  await p.fill('#code', /\d{6}/.exec(n)[0]);
  await p.click('button[type=submit]');
  await p.fill('#business', `Example Cafe ${size}`);
  await p.check('input[name=accept]');
  await note('signup-details', '/sign-up');
  await p.click('button[type=submit]');
  await p.waitForURL(/\/checkout\/[^/?]+$/);
  await note('checkout-tiers', p.url());
  await p.click('button[name=tier][value=standard]');
  await p.waitForSelector('[data-testid=order]');
  await note('checkout-order', p.url());
  await p.click('form:has(input[name=order]) button');
  await p.waitForURL(/\/checkout\/hosted\//);
  await note('checkout-hosted-payment', p.url());
  await p.click('button[value=paid]');
  await p.waitForURL(/\/invoices\//);
  await note('invoice', p.url());
  await p.goto(`${base}/client/orders`, { waitUntil: 'networkidle' });
  await note('client-orders-paid', '/client/orders');
  await ctx.close();
}
for (const size of Object.keys(SIZES)) {
  try { await flow(size); } catch (e) {
    inventory.push({ name: 'signup-flow', size, status: 'error',
      error: String(e.message).slice(0, 300) }); }
}
fs.writeFileSync(path.join(out, 'inventory.json'),
  JSON.stringify(inventory, null, 2));
console.log(inventory.map((i) => `${i.size} ${i.name} ${i.status} `
  + `${i.heading || i.error || ''}`).join('\n'));
await browser.close();
