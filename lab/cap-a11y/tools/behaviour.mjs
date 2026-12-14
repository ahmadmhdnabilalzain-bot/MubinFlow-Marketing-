// Behaviour checks the static audit cannot see. Exits 1 on any failure.
//   node tools/behaviour.mjs   (server on 4712)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { LAUNCH, open } from './scenarios.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:4712';
const axeSrc = fs.readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const results = [];
const check = (name, ok) => {
  results.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
};
const live = (p) => p.evaluate(() =>
  document.getElementById('stage').hasAttribute('data-live'));

const browser = await chromium.launch({ args: LAUNCH });

// 1. Motion button stops and restarts the live scene.
{
  const { ctx, page } = await open(browser, BASE, 'full', 'desktop');
  await page.waitForFunction(() => window.__ready === true,
    null, { timeout: 20000 });
  check('live scene starts', await live(page));
  await page.click('#motion');
  check('button stops the scene', !(await live(page)));
  check('state is reduced', await page.evaluate(() =>
    document.documentElement.dataset.motion === 'reduced'));
  check('aria-pressed is true', await page.getAttribute('#motion',
    'aria-pressed') === 'true');
  await page.click('#motion');
  await page.waitForFunction(() => window.__ready === true);
  await page.waitForTimeout(3500);
  check('button restarts the scene', await live(page));
  await ctx.close();
}

// 2. OS reduced motion: no three.js chunk is ever requested.
{
  const { ctx, page } = await open(browser, BASE, 'reduced', 'desktop');
  const urls = [];
  page.on('request', (r) => urls.push(r.url()));
  await page.reload();
  await page.waitForTimeout(3500);
  check('reduced: no 3D chunk requested',
    !urls.some((u) => /hero-3d|hero-live/.test(u)));
  check('reduced: button disabled and pressed', await page.evaluate(() => {
    const b = document.getElementById('motion');
    return b.disabled && b.getAttribute('aria-pressed') === 'true';
  }));
  await ctx.close();
}

// 3. Form: errors are text, linked, focus moves to the summary; axe clean.
{
  const { ctx, page } = await open(browser, BASE, 'full', 'desktop');
  await page.click('#contact-form button[type=submit]');
  check('summary focused', await page.evaluate(() =>
    document.activeElement.id === 'form-errors'));
  check('field linked to its error', await page.evaluate(() => {
    const i = document.getElementById('name');
    return i.getAttribute('aria-invalid') === 'true'
      && i.getAttribute('aria-describedby') === 'name-err';
  }));
  await page.addScriptTag({ content: axeSrc });
  const v = await page.evaluate(() => axe.run().then((r) =>
    r.violations.map((x) => x.id)));
  check(`axe clean in error state (${v.join(',') || 'none'})`, !v.length);
  await ctx.close();
}

// 4. Phone menu: closed links are not tabbable; Escape closes + refocuses.
{
  const { ctx, page } = await open(browser, BASE, 'reduced', 'phone');
  check('menu closed hides nav from tab order', await page.evaluate(() =>
    getComputedStyle(document.getElementById('menu-panel')).display
      === 'none'));
  await page.click('.menu-btn');
  check('menu opens', await page.getAttribute('.menu-btn',
    'aria-expanded') === 'true');
  await page.keyboard.press('Escape');
  check('Escape closes and refocuses button', await page.evaluate(() =>
    document.activeElement.classList.contains('menu-btn')));
  await ctx.close();
}

// 5. Skip link jumps to main and main receives focus.
{
  const { ctx, page } = await open(browser, BASE, 'reduced', 'desktop');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  check('skip link focuses main', await page.evaluate(() =>
    document.activeElement.id === 'main'));
  await ctx.close();
}
await browser.close();
console.log(results.join('\n'));
fs.writeFileSync('reports/behaviour.txt', results.join('\n') + '\n');
process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
