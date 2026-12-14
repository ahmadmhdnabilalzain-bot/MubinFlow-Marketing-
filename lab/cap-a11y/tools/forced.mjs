// Forced-colours check: read the computed colours Chromium applies and
// compute their ratios. node tools/forced.mjs  (server on 4712)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { ratio } from './tokens.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:4712';
const PICKS = [['body text', 'p.lead', 'color', 'body'],
  ['link', '.link', 'color', 'body'],
  ['button label', '.btn', 'color', '.btn'],
  ['control border', '#motion', 'borderTopColor', 'body'],
  ['card border', '.card', 'borderTopColor', 'body']];
const hex = (c) => '#' + c.match(/\d+/g).slice(0, 3)
  .map((n) => Number(n).toString(16).padStart(2, '0')).join('');

const browser = await chromium.launch();
const rows = ['| Scheme | Item | Colour | Against | Ratio |',
  '|---|---|---|---|---|'];
let bad = 0;
for (const scheme of ['light', 'dark']) {
  const ctx = await browser.newContext({ forcedColors: 'active',
    colorScheme: scheme });
  const page = await ctx.newPage();
  await page.goto(BASE + '/');
  for (const [label, sel, prop, bgSel] of PICKS) {
    const [fg, bg] = await page.evaluate(([s, p, b]) => [
      getComputedStyle(document.querySelector(s))[p],
      getComputedStyle(document.querySelector(b)).backgroundColor],
    [sel, prop, bgSel]);
    const r = ratio(hex(fg), hex(bg));
    const min = label.includes('border') ? 3 : 7;
    if (r < min) bad += 1;
    rows.push(`| ${scheme} | ${label} | ${hex(fg)} | ${hex(bg)} | `
      + `${r.toFixed(2)}${r < min ? ' FAIL' : ''} |`);
  }
  await ctx.close();
}
await browser.close();
fs.writeFileSync('reports/forced-colors.md',
  `# Forced colours (Chromium default palette)\n\n${rows.join('\n')}\n`);
console.log(rows.join('\n'));
process.exit(bad ? 1 : 0);
