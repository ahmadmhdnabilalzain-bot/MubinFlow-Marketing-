// node audit.mjs [--urls a.html,b.html?state=x] [--quiet]
// Checks every screen: sideways scroll, 44px targets, type scale, 4px
// grid, AA contrast, icon sizes. Needs playwright. Exit 1 on failure.
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
let pw;
try { pw = await import('playwright'); } catch {
  const g = execSync('npm root -g').toString().trim();
  pw = await import(`${g}/playwright/index.mjs`);
}
const { chromium } = pw.default ?? pw;
const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (n) => { const i = process.argv.indexOf(n);
  return i < 0 ? null : process.argv[i + 1]; };
const PAGES = (arg('--urls') || ['signin.html', 'signin.html?step=code',
  'home.html', 'messages.html', 'concepts.html', 'payment.html',
  'progress.html', 'approvals.html', 'job.html', 'delivery.html',
  'support.html'].join(',')).split(',');
const SIZES = [12, 14, 16, 20, 28, 40];
const DEV = { phone: { viewport: { width: 390, height: 844 },
  isMobile: true, hasTouch: true }, desktop: { viewport:
  { width: 1440, height: 900 } } };

function inPage() {
  const out = { targets: [], sizes: {}, grid: [], contrast: [], icons: [] };
  const vis = (e) => { const r = e.getBoundingClientRect(),
    s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' &&
      s.display !== 'none' && !e.closest('.sr,[hidden],.scrim:not(.on)'); };
  const parse = (c) => { const m = c.match(/[\d.]+/g).map(Number);
    return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 }; };
  const mix = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a),
    g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
  const lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ?
    v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
    return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const bgOf = (e) => { const stack = []; let n = e;
    while (n && n.nodeType === 1) { const s = getComputedStyle(n);
      if (s.backgroundImage !== 'none' && !/url/.test(s.backgroundImage) &&
        n !== e && /gradient/.test(s.backgroundImage)) stack.push('grad');
      const c = parse(s.backgroundColor);
      if (c.a > 0) stack.push(c); n = n.parentElement; }
    let base = parse(getComputedStyle(document.body).backgroundColor);
    for (let i = stack.length - 1; i >= 0; i--)
      if (stack[i] !== 'grad') base = mix(stack[i], base);
    return base; };
  document.querySelectorAll('a,button,input,textarea,select,summary')
    .forEach((e) => { if (!vis(e)) return; if (e.closest('.site,.stage,.vp'))
      return;
      const r = e.getBoundingClientRect();
      const inline = e.tagName === 'A' && getComputedStyle(e).display ===
        'inline' && e.closest('p');
      if (!inline && (r.height < 43.5 || r.width < 43.5))
        out.targets.push((e.className || e.tagName) + ' ' +
          Math.round(r.width) + 'x' + Math.round(r.height)); });
  document.querySelectorAll('body *').forEach((e) => {
    if (!vis(e) || e.closest('.site,.stage,.vp,svg')) return;
    const txt = [...e.childNodes].some((n) => n.nodeType === 3 &&
      n.textContent.trim());
    const s = getComputedStyle(e);
    if (txt) {
      const px = parseFloat(s.fontSize);
      out.sizes[px] = (out.sizes[px] || 0) + 1;
      const fg = parse(s.color), bg = bgOf(e), c = mix(fg, bg);
      const L1 = lum(c), L2 = lum(bg), hi = Math.max(L1, L2),
        lo = Math.min(L1, L2), ratio = (hi + .05) / (lo + .05);
      const big = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700);
      if (ratio < (big ? 3 : 4.5) && !e.closest('[disabled],.sk'))
        out.contrast.push(ratio.toFixed(2) + ' ' + (e.className ||
          e.tagName) + ' "' + e.textContent.trim().slice(0, 24) + '"'); }
    if (e.matches('.btn,.chip,.tile,.input,.textarea,.card,.row,.icon-btn,' +
      '.banner,.th,.opt,.seg,.meter,.sk')) {
      const r = e.getBoundingClientRect();
      const ok = (v) => { const m = v % 4; return m < .6 || m > 3.4 ||
        Math.abs(m - 2) < .6; };
      if (!ok(r.height) && !e.matches('.sk,.meter'))
        out.grid.push((e.className || e.tagName) + ' h=' +
          r.height.toFixed(1)); }
  });
  document.querySelectorAll('svg.ico').forEach((e) => { if (!vis(e)) return;
    const r = e.getBoundingClientRect(), sw = getComputedStyle(e).strokeWidth;
    if (![16, 20, 24].includes(Math.round(r.width)) || parseFloat(sw) !== 1.75)
      out.icons.push(Math.round(r.width) + ' stroke ' + sw); });
  out.overflow = document.documentElement.scrollWidth > innerWidth + 1;
  return out;
}

const browser = await chromium.launch();
let bad = 0;
const uniq = (a) => [...new Set(a)];
for (const theme of ['dark', 'light']) for (const [dn, d] of
  Object.entries(DEV)) for (const lang of ['en', 'ar']) for (const p of PAGES) {
  const ctx = await browser.newContext({ ...d, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const sep = p.includes('?') ? '&' : '?';
  await page.goto(`file://${here}/${p}${sep}lang=${lang}&theme=${theme}`);
  await page.waitForTimeout(500);
  const r = await page.evaluate(inPage);
  const sizeBad = Object.keys(r.sizes).map(Number)
    .filter((s) => !SIZES.includes(s));
  const probs = [];
  if (r.overflow) probs.push('SIDEWAYS SCROLL');
  if (r.targets.length) probs.push('targets: ' + uniq(r.targets).join('; '));
  if (sizeBad.length) probs.push('type sizes: ' + sizeBad.join(','));
  if (r.contrast.length) probs.push('contrast: ' + uniq(r.contrast)
    .slice(0, 6).join('; '));
  if (r.grid.length) probs.push('grid: ' + uniq(r.grid).slice(0, 6).join('; '));
  if (r.icons.length) probs.push('icons: ' + uniq(r.icons).join('; '));
  if (probs.length) { bad++;
    console.log(`FAIL ${theme} ${dn} ${lang} ${p}\n  ` + probs.join('\n  ')); }
  else if (!process.argv.includes('--quiet'))
    console.log(`ok   ${theme} ${dn} ${lang} ${p}`);
  await ctx.close();
}
await browser.close();
console.log(bad ? `${bad} screens with problems` : 'all screens pass');
process.exit(bad ? 1 : 0);
