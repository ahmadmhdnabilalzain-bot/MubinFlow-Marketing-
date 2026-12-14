// Measures every text element: apparent size (after 3D scale) and WCAG
// contrast against the nearest solid background. Prints violations.
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_CORE ?? "playwright-core");
const BASE = process.env.BASE ?? "http://localhost:4173";
const PAGES = ["", "services/", "how-it-works/", "about/", "contact/",
  "terms/", "privacy/"];
const browser = await chromium.launch({ executablePath:
  process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const probe = () => {
  const parse = (c) => c.match(/[\d.]+/g).map(Number);
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <=
    .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
    return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const bgOf = (el) => { for (let e = el; e; e = e.parentElement) {
    const c = parse(getComputedStyle(e).backgroundColor);
    if ((c[3] ?? 1) > .9) return c; } return [255, 255, 255]; };
  const out = [];
  const w = document.createTreeWalker(document.body, NodeFilter
    .SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement, cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0) continue;
    const k = el.offsetWidth ? r.width / el.offsetWidth : 1;
    const size = parseFloat(cs.fontSize) * Math.min(1, k);
    const fg = parse(cs.color), bg = bgOf(el);
    const a = fg[3] ?? 1;
    const mix = fg.slice(0, 3).map((v, i) => v * a + bg[i] * (1 - a));
    const [l1, l2] = [lum(mix), lum(bg)].sort((x, y) => y - x);
    const ratio = (l1 + .05) / (l2 + .05);
    const big = size >= 24 || (size >= 18.66 && +cs.fontWeight >= 700);
    if (size < 12.95 || ratio < (big ? 3 : 4.5)) out.push(
      `${el.tagName}.${el.className} "${n.textContent.trim()
        .slice(0, 30)}" ${size.toFixed(1)}px ratio ${ratio.toFixed(2)}`);
  }
  return out;
};
const res = [];
for (const lang of ["en", "ar"]) for (const w of [320, 1280]) {
  const ctx = await browser.newContext({ viewport: { width: w,
    height: 800 }, reducedMotion: "reduce",
    colorScheme: process.env.SCHEME ?? "light" });
  const page = await ctx.newPage();
  for (const p of PAGES) {
    await page.goto(`${BASE}/${lang}/${p}`, { waitUntil: "networkidle" });
    for (const v of await page.evaluate(probe))
      res.push(`${lang} ${w} /${p} ${v}`);
  }
  await ctx.close();
}
await browser.close();
const uniq = [...new Set(res)];
fs.writeFileSync(process.argv[2] ?? "measure.txt",
  uniq.join("\n") + "\n");
console.log(uniq.length ? uniq.join("\n") : "all text >= 13px and AA");
