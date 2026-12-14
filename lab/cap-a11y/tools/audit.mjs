// Audit the BUILT page: axe per scenario, keyboard walk, weights,
// carbon. node tools/audit.mjs  (needs `npm run build`, serve on 4712)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { LAUNCH, SCENARIOS, SIZES, open, scrollThrough }
  from './scenarios.mjs';
import { carbon } from './carbon.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:4712';
const axeSrc = fs.readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa',
  'best-practice'];

async function axeRun(page) {
  await page.addScriptTag({ content: axeSrc });
  const r = await page.evaluate((tags) =>
    axe.run(document, { runOnly: tags }), TAGS);
  return { violations: r.violations.map((v) => `${v.id} x${v.nodes.length}`),
    passes: r.passes.length, incomplete: r.incomplete.map((v) => v.id) };
}

// Tab through the page: every stop must be visible and ringed.
async function keyboardWalk(page) {
  const stops = [];
  for (let i = 0; i < 40; i += 1) {
    await page.keyboard.press('Tab');
    const s = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const head = document.querySelector('.site-header')
        .getBoundingClientRect().bottom;
      return { tag: el.tagName.toLowerCase(), id: el.id || el.textContent
        .trim().slice(0, 24), ring: cs.outlineStyle !== 'none'
        && parseFloat(cs.outlineWidth) >= 2, w: Math.round(r.width),
        h: Math.round(r.height),
        hidden: r.height === 0 || (!el.closest('header,.skip')
          && r.top < head - 1 && r.top > -1) };
    });
    if (!s) break;
    if (stops.length && stops[0].id === s.id) break;
    stops.push(s);
  }
  return stops;
}

// Budgets in bytes on the wire (brotli text, images as served).
const BUDGET = { full: 200e3, dark: 200e3, more: 200e3, forced: 200e3,
  reduced: 75e3, lite: 80e3, rdata: 80e3 };

async function domFacts(page) {
  return page.evaluate(() => {
    const q = (s) => document.querySelectorAll(s).length;
    const attrs = [...document.querySelectorAll('*')].reduce((n, e) =>
      n + [...e.attributes].filter((a) => /^aria-|^role$/.test(a.name))
        .length, 0);
    return { lang: document.documentElement.lang, h1: q('h1'),
      headings: q('h1,h2,h3'), header: q('header'), nav: q('nav'),
      main: q('main'), footer: q('footer'), sections: q('section'),
      ariaAttrs: attrs, imgs: q('img'), noAlt: q('img:not([alt])'),
      picture: q('picture'), canvas: q('canvas') };
  });
}

const out = { axe: {}, keys: {}, weights: {}, dom: {}, budget: [] };
const browser = await chromium.launch({ args: LAUNCH });
for (const sc of Object.keys(SCENARIOS)) {
  for (const size of Object.keys(SIZES)) {
    const { ctx, page, bytes } = await open(browser, BASE, sc, size);
    await page.waitForTimeout(4500);
    const topLive = await page.evaluate(() =>
      document.getElementById('stage').hasAttribute('data-live'));
    await scrollThrough(page);
    await page.waitForTimeout(1200);
    const total = Object.values(bytes).reduce((a, b) => a + b, 0);
    const key = `${sc}/${size}`;
    out.weights[key] = { ...bytes, total, live: topLive,
      ...carbon(total) };
    out.axe[key] = await axeRun(page);
    if (sc === 'full') out.dom[size] = await domFacts(page);
    if (total > BUDGET[sc]) out.budget.push(`${key} ${total} > ${BUDGET[sc]}`);
    if (size === 'desktop' && ['full', 'reduced'].includes(sc)) {
      await page.evaluate(() => scrollTo(0, 0));
      out.keys[sc] = await keyboardWalk(page);
    }
    console.log(key, 'axe', out.axe[key].violations.join(',') || 'clean',
      'KB', Math.round(total / 1024), 'live', topLive);
    await ctx.close();
  }
}
await browser.close();
fs.writeFileSync('reports/audit.json', JSON.stringify(out, null, 1));
const bad = Object.values(out.axe).some((a) => a.violations.length)
  || out.budget.length;
console.log(out.budget.length ? `OVER BUDGET: ${out.budget}` : 'budgets ok');
process.exit(bad ? 1 : 0);
