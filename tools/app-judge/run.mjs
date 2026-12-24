// Captures app routes at phone and desktop sizes, in English and Arabic,
// and judges each capture with the free checks in checks.mjs.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { collectInPage } from './collect.mjs';
import { judgePage, summarise } from './checks.mjs';

export const SIZES = {
  phone: { width: 360, height: 740, deviceScaleFactor: 1, phone: true },
  desktop: { width: 1280, height: 800, deviceScaleFactor: 1, phone: false },
};
export const CHROMIUM = process.env.APP_JUDGE_CHROMIUM
  ?? '/opt/pw-browsers/chromium_headless_shell-1243/'
  + 'chrome-headless-shell-linux64/chrome-headless-shell';

/** Browser flags that keep memory small on a shared machine. */
export const LEAN = ['--no-sandbox', '--disable-dev-shm-usage',
  '--disable-gpu', '--disable-extensions', '--mute-audio',
  '--js-flags=--max-old-space-size=384'];

export function loadPlaywright(root) {
  const req = createRequire(path.join(root, 'apps/web/package.json'));
  return req('playwright-core').chromium;
}

const INIT = `
window.__cls = 0; window.__lcp = null;
new PerformanceObserver((l) => { for (const e of l.getEntries())
  if (!e.hadRecentInput) window.__cls += e.value; })
  .observe({ type: 'layout-shift', buffered: true });
new PerformanceObserver((l) => { const e = l.getEntries().pop();
  if (e) window.__lcp = e.startTime; })
  .observe({ type: 'largest-contentful-paint', buffered: true });`;

async function settle(page) {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
    await document.fonts.ready;
  });
  await page.waitForTimeout(400);
}

/** judgeOne, tried again when the browser tab dies (low memory). */
export async function judgeRetry(browser, job, tries = 3) {
  for (let i = 1; ; i++) {
    try { return await judgeOne(browser, job); }
    catch (e) { if (i >= tries || !/crash|closed/i.test(String(e))) throw e; }
  }
}

/** One route, one size, one language: shots and findings. */
export async function judgeOne(browser, { base, route, size, lang, out,
  cookies = [] }) {
  const s = SIZES[size];
  const ctx = await browser.newContext({ viewport: { width: s.width,
    height: s.height }, deviceScaleFactor: s.deviceScaleFactor,
    locale: lang === 'ar' ? 'ar-AE' : 'en-GB', isMobile: s.phone,
    hasTouch: s.phone });
  await ctx.addCookies([{ name: 'mf_locale', value: lang, url: base },
    ...cookies.map(([name, value]) => ({ name, value, url: base }))]);
  await ctx.addInitScript(INIT);
  const page = await ctx.newPage();
  await page.goto(base + route, { waitUntil: 'domcontentloaded',
    timeout: 120000 });
  await settle(page);
  const data = await page.evaluate(collectInPage, s.width);
  const [cls, lcp] = await page.evaluate(() => [window.__cls, window.__lcp]);
  const name = `${route.replace(/\W+/g, '_').replace(/^_|_$/g, '')
    || 'home'}-${size}-${lang}`;
  fs.mkdirSync(out, { recursive: true });
  const shot = path.join(out, `${name}.png`);
  await page.screenshot({ path: shot, fullPage: true });
  await ctx.close();
  const findings = judgePage(data, { phone: s.phone, arabic: lang === 'ar',
    cls: +cls.toFixed(3), lcp });
  return { name, route, size, lang, shot, cls, lcp, findings,
    ...summarise(findings) };
}

export function report(results, extra = {}) {
  const lines = ['# App judge', ''];
  for (const r of results) {
    lines.push(`## ${r.name}: ${r.fail} fail, ${r.warn} warn`);
    lines.push(`cls ${r.cls.toFixed?.(3) ?? r.cls}, lcp ${r.lcp === null
      ? 'n/a' : Math.round(r.lcp) + 'ms'}`);
    for (const f of r.findings) {
      lines.push(`- ${f.level} ${f.id} ${f.where}: ${f.note}`);
    }
    lines.push('');
  }
  if (extra.lighthouse) lines.push('## Lighthouse', '```json',
    JSON.stringify(extra.lighthouse, null, 1), '```');
  if (extra.tokens) lines.push('## Token contrast',
    `${extra.tokens.filter((t) => t.ok).length} of ${extra.tokens.length} `
    + 'pairs reach AA');
  return lines.join('\n');
}
