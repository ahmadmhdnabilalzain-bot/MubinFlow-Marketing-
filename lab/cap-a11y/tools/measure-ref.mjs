// Study a reference page for technique: node tools/measure-ref.mjs <url>
// Reports bytes by type, landmarks, lang, skip link, media-query
// coverage in reachable stylesheets, picture formats and axe results.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const axeSrc = fs.readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const url = process.argv[2];

async function sheets(page) {
  return page.evaluate(() => {
    const out = { rm: 0, rd: 0, fc: 0, dark: 0, contrast: 0, rules: 0 };
    const walk = (rules) => { for (const r of rules) {
      out.rules += 1;
      const t = r.media?.mediaText || '';
      if (/reduced-motion/.test(t)) out.rm += 1;
      if (/reduced-data/.test(t)) out.rd += 1;
      if (/forced-colors/.test(t)) out.fc += 1;
      if (/prefers-color-scheme/.test(t)) out.dark += 1;
      if (/prefers-contrast/.test(t)) out.contrast += 1;
      if (r.cssRules) walk(r.cssRules); } };
    for (const s of document.styleSheets) {
      try { walk(s.cssRules); } catch { out.blocked = (out.blocked || 0) + 1; }
    }
    return out;
  });
}

async function dom(page) {
  return page.evaluate(() => {
    const q = (s) => document.querySelectorAll(s).length;
    const sources = [...document.querySelectorAll('picture source')]
      .map((s) => s.type || 'none');
    const imgs = [...document.images];
    return {
      lang: document.documentElement.lang,
      landmarks: { header: q('header,[role=banner]'), nav: q('nav'),
        main: q('main,[role=main]'), footer: q('footer'),
        aside: q('aside') },
      skip: q('a[href^="#"]:not([href="#"])[class*=skip],a.skip'),
      h1: q('h1'), headings: q('h1,h2,h3,h4,h5,h6'),
      aria: q('[aria-label],[aria-labelledby],[aria-hidden]'),
      roles: q('[role]'), canvas: q('canvas'), video: q('video'),
      img: imgs.length, noAlt: imgs.filter((i) => !i.hasAttribute('alt'))
        .length, lazy: imgs.filter((i) => i.loading === 'lazy').length,
      picture: q('picture'), sourceTypes: [...new Set(sources)],
      srcset: q('img[srcset],source[srcset]'),
      dialogs: q('dialog,[role=dialog]'),
    };
  });
}

const browser = await chromium.launch();
const res = {};
for (const motion of ['no-preference', 'reduce']) {
  const ctx = await browser.newContext({ viewport: { width: 1440,
    height: 900 }, reducedMotion: motion });
  const page = await ctx.newPage();
  const bytes = {};
  page.on('response', async (r) => {
    try {
      const b = (await r.body()).length;
      const t = r.headers()['content-type']?.split(';')[0] || 'other';
      const k = t.split('/')[0] === 'application' ? t : t.split('/')[0];
      bytes[k] = (bytes[k] || 0) + b;
    } catch { /* redirects have no body */ }
  });
  await page.goto(url, { waitUntil: 'load', timeout: 45000 });
  await page.waitForTimeout(3000);
  const o = { dom: await dom(page), css: await sheets(page),
    total: Object.values(bytes).reduce((a, b) => a + b, 0), bytes };
  if (motion === 'no-preference') {
    await page.addScriptTag({ content: axeSrc });
    const r = await page.evaluate(() => axe.run(document,
      { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }));
    o.axe = r.violations.map((v) => `${v.id}:${v.impact}:${v.nodes.length}`);
  }
  res[motion] = o;
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify({ url, ...res }, null, 1));
