// Behaviour checks: offline, external requests, keyboard, lite mode.
// Needs `vite` on 4711 (dev) or pass a base URL as argv[2].
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const root = process.env.PW_ROOT
  || execSync('npm root -g').toString().trim();
const { chromium } = createRequire(`${root}/`)('playwright');

const base = process.argv[2] || 'http://127.0.0.1:4711';
const results = [];
const ok = (name, pass, extra = '') => {
  results.push(pass);
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name} ${extra}`);
};

const browser = await chromium.launch();
async function open(page, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440,
    height: 900 }, ...opts });
  const p = await ctx.newPage();
  const external = [];
  p.on('request', (r) => {
    if (!r.url().startsWith(base) && !r.url().startsWith('data:')) {
      external.push(r.url());
    }
  });
  await p.goto(`${base}/${page}.html`);
  await p.waitForTimeout(700);
  return { ctx, p, external };
}

// 1. No external requests, works offline after load.
for (const page of ['analytics', 'board', 'preview']) {
  const { ctx, p, external } = await open(page);
  ok(`${page}: no external requests`, external.length === 0,
    external.join(','));
  await ctx.setOffline(true);
  const before = await p.locator('#app').innerText();
  if (page === 'analytics') await p.getByRole('radio',
    { name: 'Leads' }).click();
  if (page === 'preview') await p.fill('#biz', 'Offline Test');
  if (page === 'board') {
    await p.locator('.grip').first().focus();
    await p.keyboard.press('Space');
    await p.keyboard.press('ArrowRight');
  }
  await p.waitForTimeout(700);
  const after = await p.locator('#app').innerText();
  ok(`${page}: reacts while offline`, before !== after);
  await ctx.close();
}

// 2. Keyboard-only board move.
{
  const { ctx, p } = await open('board');
  const card = p.locator('.post', { hasText: 'Ramadan' }).locator('button');
  await card.focus();
  await p.keyboard.press('Space');
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('Space');
  const day = await p.locator('.col[data-day="3"] .post',
    { hasText: 'Ramadan' }).count();
  ok('board: keyboard move Tue -> Thu', day === 1);
  await card.focus();
  await p.keyboard.press('Space');
  await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('Escape');
  const same = await p.locator('.col[data-day="3"] .post',
    { hasText: 'Ramadan' }).count();
  ok('board: Escape restores the card to Thursday', same === 1);
  await p.waitForTimeout(200);
  const live = await p.locator('[aria-live]').first().innerText();
  ok('board: live region has text', live.length > 0, live);
  await ctx.close();
}

// 3. Analytics keyboard + lite mode + labels.
{
  const { ctx, p } = await open('analytics');
  await p.getByRole('radio', { name: 'Reach' }).focus();
  await p.keyboard.press('ArrowRight');
  const on = await p.getByRole('radio', { name: 'Clicks' })
    .getAttribute('aria-checked');
  ok('analytics: arrow keys switch metric', on === 'true');
  const unnamed = await p.$$eval('button, input, select', (els) =>
    els.filter((e) => !(e.getAttribute('aria-label') || e.innerText
      || (e.labels && e.labels.length))).length);
  ok('analytics: every control has a name', unnamed === 0);
  await ctx.close();
}
{
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(`${base}/analytics.html`);
  await p.waitForTimeout(400);
  const lite = await p.evaluate(() =>
    document.documentElement.hasAttribute('data-lite'));
  ok('analytics: reduced motion sets lite', lite);
  await p.screenshot({ path: 'shots/analytics-desk-lite.png' });
  await ctx.close();
}
await browser.close();
process.exit(results.every(Boolean) ? 0 : 1);
